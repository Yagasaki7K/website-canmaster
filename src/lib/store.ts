import { initializeApp, type FirebaseOptions } from "firebase/app";
import {
  collection,
  deleteDoc,
  doc,
  initializeFirestore,
  onSnapshot,
  runTransaction,
  setDoc,
  type Firestore,
} from "firebase/firestore";
import type { Entry } from "./types";

// CanMaster data layer: one plain CRUD over Firestore, nothing else.
//
// Model: one document per person per day in the `entries` collection,
// id = "<normalized-name>_<YYYY-MM-DD>", fields { name, date, count,
// updatedAt }. Every total, balance and ranking is computed in the
// frontend from these documents.
//
// Rules that keep the screen honest:
// - The realtime listener is the only source of numbers on screen.
// - A snapshot that still carries an unconfirmed local write is never
//   shown: the screen keeps the last server-confirmed state instead of
//   dropping the pending document (which used to zero the counters).
// - "+1 can" is a transaction on the document itself, never a
//   read-modify-write from stale screen state.
// - No local mode, no optimistic sums, no silent fallbacks. A failed
//   operation throws and the caller shows the cause in a toast; the
//   screen does not change.
export interface Store {
  /** Realtime read. Calls onEntries with server-confirmed entries only. */
  subscribe: (
    onEntries: (entries: Entry[]) => void,
    onError: (error: Error) => void,
  ) => () => void;
  /** Create or update the entry for a person/day with an exact count. */
  setEntry: (name: string, date: string, count: number) => Promise<void>;
  /** Atomically add `delta` to the person/day entry, creating it if needed. */
  incrementEntry: (name: string, date: string, delta?: number) => Promise<void>;
  /** Delete one entry document by id. */
  removeEntry: (id: string) => Promise<void>;
}

export const entryId = (name: string, date: string) =>
  `${name.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")}_${date}`;

const toEntry = (id: string, data: Record<string, unknown>): Entry | null => {
  const name = String(data.name ?? "").trim();
  const date = String(data.date ?? "");
  const count = Number(data.count ?? 0);
  if (!name || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(count)) {
    return null;
  }
  return { id, name, date, count, updatedAt: Number(data.updatedAt ?? 0) };
};

/** CRUD bound to an already-initialized Firestore instance. */
export const createCrud = (db: Firestore): Store => {
  const entriesRef = collection(db, "entries");
  const entryRef = (name: string, date: string) =>
    doc(db, "entries", entryId(name, date));

  return {
    subscribe(onEntries, onError) {
      let serverSeen = false;
      return onSnapshot(
        entriesRef,
        // Metadata changes matter: when a local write is acknowledged by
        // the server only the metadata flips, and without this flag the
        // listener would never fire again for that document.
        { includeMetadataChanges: true },
        (snap) => {
          if (snap.metadata.fromCache && !serverSeen) {
            // First paint must come from the database, not an empty
            // cache snapshot: keep showing the loading state.
            return;
          }
          if (!snap.metadata.fromCache) serverSeen = true;
          if (snap.metadata.hasPendingWrites) {
            // Our write is not confirmed yet. Keep the last confirmed
            // numbers on screen; the acknowledged snapshot follows.
            return;
          }
          const entries = snap.docs
            .map((d) => toEntry(d.id, d.data()))
            .filter((e): e is Entry => e !== null);
          onEntries(entries);
        },
        (error) => onError(error),
      );
    },

    async setEntry(name, date, count) {
      const cleanName = name.trim();
      await setDoc(entryRef(cleanName, date), {
        name: cleanName,
        date,
        count: Math.round(count),
        updatedAt: Date.now(),
      });
    },

    async incrementEntry(name, date, delta = 1) {
      const cleanName = name.trim();
      const ref = entryRef(cleanName, date);
      await runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        const current = snap.exists() ? Number(snap.data().count ?? 0) : 0;
        const next = Math.max(0, current + delta);
        if (next === current) return;
        if (next === 0) {
          tx.delete(ref);
          return;
        }
        tx.set(ref, {
          name: cleanName,
          date,
          count: next,
          updatedAt: Date.now(),
        });
      });
    },

    async removeEntry(id) {
      await deleteDoc(doc(db, "entries", id));
    },
  };
};

const firebaseConfig = (): FirebaseOptions => {
  const env = import.meta.env;
  const config: FirebaseOptions = {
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
  return config;
};

/** Production store. Throws immediately when the build has no config. */
export const createStore = (): Store => {
  const db = initializeFirestore(initializeApp(firebaseConfig()), {
    // Long polling: the default streaming transport stalls behind some
    // proxies/antivirus, leaving writes stuck unconfirmed.
    experimentalForceLongPolling: true,
  });
  return createCrud(db);
};
