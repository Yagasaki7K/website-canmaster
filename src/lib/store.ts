import type { Entry } from "./types";

// Data layer: Firestore only. There is no local mode and no optimistic
// state: every number on screen comes from documents read back from the
// database, and a save only counts after Firestore confirms it.
export interface Store {
  subscribe: (
    onEntries: (entries: Entry[]) => void,
    onError: (error: Error) => void,
  ) => () => void;
  upsert: (entry: Entry) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

const firebaseConfig = () => {
  const env = import.meta.env;
  const config = {
    apiKey: env.VITE_FIREBASE_API_KEY as string | undefined,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
    projectId: env.VITE_FIREBASE_PROJECT_ID as string | undefined,
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
    appId: env.VITE_FIREBASE_APP_ID as string | undefined,
  };
  const missing = Object.entries(config)
    .filter(([, value]) => !value)
    .map(([key]) => key);
  if (missing.length > 0) {
    throw new Error(`Firebase config missing in build: ${missing.join(", ")}`);
  }
  return config as Record<keyof typeof config, string>;
};

export const createStore = async (): Promise<Store> => {
  const config = firebaseConfig();
  const { initializeApp } = await import("firebase/app");
  const { initializeFirestore, collection, onSnapshot, doc, setDoc, deleteDoc } =
    await import("firebase/firestore");
  // Long polling: the default streaming transport stalls behind
  // some proxies/antivirus, leaving writes stuck in offline cache.
  const db = initializeFirestore(initializeApp(config), {
    experimentalForceLongPolling: true,
  });
  const col = collection(db, "entries");
  return {
    subscribe(onEntries, onError) {
      return onSnapshot(
        col,
        (snap) => {
          // Firestore stores name + value + date per document; every
          // total, balance and ranking is computed in the frontend
          // exclusively from these documents.
          const remote = snap.docs
            // Only server-confirmed documents count. A pending write
            // sitting in the offline cache must not move any number
            // on screen until the database actually has it.
            .filter((d) => !d.metadata.hasPendingWrites)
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
        },
        (error) => onError(error),
      );
    },
    async upsert(entry) {
      const { id, ...data } = entry;
      await setDoc(doc(db, "entries", id), data);
    },
    async remove(id) {
      await deleteDoc(doc(db, "entries", id));
    },
  };
};

export const entryId = (name: string, date: string) =>
  `${name.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")}_${date}`;
