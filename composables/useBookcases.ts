import { ref } from 'vue';
import type { Bookcase } from '../types/bookcase';

export const bookcases = ref<Bookcase[]>([]);
export const bookcasesLoading = ref(false);

let unsubscribe: (() => void) | null = null;
let listeningAs: string | null = null;

export async function startListeningBookcases(userId: string) {
  if (listeningAs === userId) return;
  stopListeningBookcases();
  listeningAs = userId;
  bookcasesLoading.value = true;

  const { db } = await import('../lib/firebase');
  const { collection, query, orderBy, onSnapshot } = await import('firebase/firestore');
  if (!db) { bookcasesLoading.value = false; return; }

  const q = query(collection(db, 'users', userId, 'bookcases'), orderBy('createdAt', 'asc'));
  unsubscribe = onSnapshot(q, (snap) => {
    bookcases.value = snap.docs.map(d => ({ id: d.id, ...d.data() } as Bookcase));
    bookcasesLoading.value = false;
  });
}

export function stopListeningBookcases() {
  unsubscribe?.();
  unsubscribe = null;
  listeningAs = null;
  bookcases.value = [];
}

export async function addBookcase(userId: string, name: string, shelves = 6) {
  const { db } = await import('../lib/firebase');
  const { collection, addDoc, serverTimestamp } = await import('firebase/firestore');
  if (!db) return;
  return addDoc(collection(db, 'users', userId, 'bookcases'), {
    name: name.trim(),
    shelves,
    createdAt: serverTimestamp(),
  });
}

export async function updateBookcase(userId: string, bookcaseId: string, fields: Partial<Pick<import('../types/bookcase').Bookcase, 'name' | 'shelves'>>) {
  const { db } = await import('../lib/firebase');
  const { doc, updateDoc } = await import('firebase/firestore');
  if (!db) return;
  return updateDoc(doc(db, 'users', userId, 'bookcases', bookcaseId), fields);
}

export async function deleteBookcase(userId: string, bookcaseId: string) {
  const { db } = await import('../lib/firebase');
  const { doc, deleteDoc } = await import('firebase/firestore');
  if (!db) return;
  return deleteDoc(doc(db, 'users', userId, 'bookcases', bookcaseId));
}
