import { ref } from 'vue';
import type { User } from 'firebase/auth';

export const currentUser = ref<User | null>(null);
export const authLoading = ref(true);

let listenerUp = false;

export function initAuth() {
  if (import.meta.env.SSR || listenerUp) return;
  listenerUp = true;

  import('../lib/firebase').then(({ auth }) => {
    if (!auth) { authLoading.value = false; return; }
    import('firebase/auth').then(({ onAuthStateChanged, getRedirectResult }) => {
      getRedirectResult(auth)
        .then(result => {
          console.log('[auth] getRedirectResult user:', result?.user?.email ?? 'null');
          if (result?.user) {
            currentUser.value = result.user;
            authLoading.value = false;
          }
        })
        .catch(err => console.error('[auth] getRedirectResult error:', err));

      onAuthStateChanged(auth, (user) => {
        console.log('[auth] onAuthStateChanged user:', user?.email ?? 'null');
        currentUser.value = user;
        authLoading.value = false;
      });
    });
  });
}

export async function signIn() {
  const { auth } = await import('../lib/firebase');
  const { GoogleAuthProvider, signInWithPopup } = await import('firebase/auth');
  if (!auth) throw new Error('Firebase not initialized');
  await signInWithPopup(auth, new GoogleAuthProvider());
}

export async function signOut() {
  const { auth } = await import('../lib/firebase');
  const { signOut: fbSignOut } = await import('firebase/auth');
  if (!auth) return;
  await fbSignOut(auth);
}
