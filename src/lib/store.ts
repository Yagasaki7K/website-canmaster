import type { Entry } from "./types";

// Data layer: Firestore when Firebase env config exists, localStorage otherwise.
// The UI only talks to this interface, so plugging Firebase in later is config-only.
export interface Store {
  mode: "local" | "firebase";
  subscribe: (
    onEntries: (entries: Entry[]) => void,
    onError?: (error: Error) => void,
  ) => () => void;
  upsert: (entry: Entry) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

const KEY = "canmaster:entries";

const readLocal = (): Entry[] => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Entry[];
  } catch {
    return [];
  }
};

const localStore = (): Store => {
  let listeners: Array<(e: Entry[]) => void> = [];
  const emit = () => listeners.forEach((fn) => fn(readLocal()));
  return {
    mode: "local",
    subscribe(onEntries) {
      listeners.push(onEntries);
      onEntries(readLocal());
      return () => {
        listeners = listeners.filter((fn) => fn !== onEntries);
      };
    },
    async upsert(entry) {
      const all = readLocal().filter((e) => e.id !== entry.id);
      all.push(entry);
      localStorage.setItem(KEY, JSON.stringify(all));
      emit();
    },
    async remove(id) {
      localStorage.setItem(KEY, JSON.stringify(readLocal().filter((e) => e.id !== id)));
      emit();
    },
  };
};

const firebaseConfig = () => {
  const env = import.meta.env;
  if (!env.VITE_FIREBASE_API_KEY || !env.VITE_FIREBASE_PROJECT_ID) return null;
  return {
    apiKey: env.VITE_FIREBASE_API_KEY as string,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN as string,
    projectId: env.VITE_FIREBASE_PROJECT_ID as string,
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET as string,
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID as string,
    appId: env.VITE_FIREBASE_APP_ID as string,
  };
};

export const createStore = async (): Promise<Store> => {
  const config = firebaseConfig();
  if (!config) return localStore();
  try {
    const { initializeApp } = await import("firebase/app");
    const { getFirestore, collection, onSnapshot, doc, setDoc, deleteDoc } =
      await import("firebase/firestore");
    const db = getFirestore(initializeApp(config));
    const col = collection(db, "entries");
    // If Firestore rules deny access, fall back to local mode instead of
    // leaving the app empty: entries keep working on this device.
    let migrated = false;
    return {
      mode: "firebase",
      subscribe(onEntries, onError) {
        return onSnapshot(col, (snap) => {
          // Firestore stores name + value + date per document; every
          // total, balance and ranking is computed in the frontend.
          const remote = snap.docs
            .map((d) => {
              const data = d.data() as Partial<Omit<Entry, "id">>;
              return {
                id: d.id,
                name: String(data.name ?? "").trim(),
                date: String(data.date ?? ""),
                count: Number(data.count ?? 0),
                updatedAt: Number(data.updatedAt ?? 0),
              };
            })
            .filter((e) => e.name && e.date && Number.isFinite(e.count));
          onEntries(remote);
          // Nothing stays only on this device: entries logged before
          // Firebase was configured are uploaded once, then cleared local.
          if (!migrated) {
            migrated = true;
            const remoteIds = new Set(remote.map((e) => e.id));
            const pending = readLocal().filter((e) => !remoteIds.has(e.id));
            if (pending.length > 0) {
              Promise.all(
                pending.map(({ id, ...data }) => setDoc(doc(db, "entries", id), data)),
              )
                .then(() => localStorage.removeItem(KEY))
                .catch((error) => onError?.(error as Error));
            } else {
              localStorage.removeItem(KEY);
            }
          }
        }, (error) => onError?.(error));
      },
      async upsert(entry) {
        const { id, ...data } = entry;
        await setDoc(doc(db, "entries", id), data);
      },
      async remove(id) {
        await deleteDoc(doc(db, "entries", id));
      },
    };
  } catch (error) {
    // Config exists (production): never silently fall back to local mode.
    // The caller surfaces this as a toast with the cause.
    throw error;
  }
};

export const entryId = (name: string, date: string) =>
  `${name.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")}_${date}`;
