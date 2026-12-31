import type { Entry } from "./types";

// Data layer: Firestore when Firebase env config exists, localStorage otherwise.
// The UI only talks to this interface, so plugging Firebase in later is config-only.
export interface Store {
  mode: "local" | "firebase";
  subscribe: (onEntries: (entries: Entry[]) => void) => () => void;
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
    const fallback = localStore();
    let denied = false;
    return {
      mode: "firebase",
      subscribe(onEntries) {
        return onSnapshot(
          col,
          (snap) => {
            onEntries(
              snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Entry, "id">) })),
            );
          },
          () => {
            denied = true;
            fallback.subscribe(onEntries);
          },
        );
      },
      async upsert(entry) {
        if (denied) return fallback.upsert(entry);
        try {
          const { id, ...data } = entry;
          await setDoc(doc(db, "entries", id), data);
        } catch {
          denied = true;
          await fallback.upsert(entry);
        }
      },
      async remove(id) {
        if (denied) return fallback.remove(id);
        try {
          await deleteDoc(doc(db, "entries", id));
        } catch {
          denied = true;
          await fallback.remove(id);
        }
      },
    };
  } catch {
    return localStore();
  }
};

export const entryId = (name: string, date: string) =>
  `${name.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")}_${date}`;
