import { ref } from 'vue';
import type { Book } from '../types/book';

export const books = ref<Book[]>([]);
export const booksLoading = ref(false);

let unsubscribe: (() => void) | null = null;
let listeningAs: string | null = null;

export async function startListening(userId: string) {
  if (listeningAs === userId) return;
  stopListening();
  listeningAs = userId;
  booksLoading.value = true;

  const { db } = await import('../lib/firebase');
  const { collection, query, orderBy, onSnapshot } = await import('firebase/firestore');
  if (!db) { booksLoading.value = false; return; }

  const q = query(
    collection(db, 'users', userId, 'books'),
    orderBy('addedAt', 'desc')
  );
  unsubscribe = onSnapshot(q, (snap) => {
    books.value = snap.docs.map(d => ({ id: d.id, ...d.data() } as Book));
    booksLoading.value = false;
  });
}

export function stopListening() {
  unsubscribe?.();
  unsubscribe = null;
  listeningAs = null;
  books.value = [];
}

export async function addBook(userId: string, data: Omit<Book, 'id' | 'addedAt'>) {
  const { db } = await import('../lib/firebase');
  const { collection, addDoc, serverTimestamp } = await import('firebase/firestore');
  if (!db) return;
  return addDoc(collection(db, 'users', userId, 'books'), {
    ...data,
    addedAt: serverTimestamp(),
  });
}

export async function updateBook(
  userId: string,
  bookId: string,
  updates: Partial<Omit<Book, 'id' | 'addedAt'>>
) {
  const { db } = await import('../lib/firebase');
  const { doc, updateDoc } = await import('firebase/firestore');
  if (!db) return;
  return updateDoc(doc(db, 'users', userId, 'books', bookId), updates);
}

export async function deleteBook(userId: string, bookId: string) {
  const { db } = await import('../lib/firebase');
  const { doc, deleteDoc } = await import('firebase/firestore');
  if (!db) return;
  return deleteDoc(doc(db, 'users', userId, 'books', bookId));
}
