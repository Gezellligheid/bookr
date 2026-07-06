<!-- https://vike.dev/Layout -->

<template>
  <!-- Auth loading — shown during SSR hydration and Firebase init -->
  <div v-if="authLoading" class="min-h-screen flex items-center justify-center bg-white">
    <div class="w-8 h-8 rounded-full border-4 border-blue-600 border-t-transparent animate-spin"></div>
  </div>

  <!-- Unauthenticated -->
  <LoginScreen v-else-if="!currentUser" @sign-in="signIn" />

  <!-- Authenticated app shell -->
  <div v-else class="min-h-screen bg-gray-50">
    <div id="page-content" class="pb-20 max-w-xl mx-auto">
      <slot />
    </div>
    <AppNav />
  </div>
</template>

<script lang="ts" setup>
import { provide, watch, onMounted } from 'vue';
import { currentUser, authLoading, initAuth, signIn, signOut } from '../composables/useAuth';
import { startListening, stopListening } from '../composables/useBooks';
import { startListeningBookcases, stopListeningBookcases } from '../composables/useBookcases';
import LoginScreen from '../components/LoginScreen.vue';
import AppNav from '../components/AppNav.vue';

provide('auth', { user: currentUser, authLoading, signIn, signOut });

onMounted(() => {
  initAuth();
});

watch(currentUser, (user) => {
  if (user) {
    startListening(user.uid);
    startListeningBookcases(user.uid);
  } else {
    stopListening();
    stopListeningBookcases();
  }
}, { immediate: true });
</script>

<style>
body {
  margin: 0;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}
* {
  box-sizing: border-box;
}
a {
  text-decoration: none;
  color: inherit;
}
</style>

<style scoped>
#page-content {
  opacity: 1;
  transition: opacity 0.2s ease;
}
:global(body.page-transition) #page-content {
  opacity: 0;
}
</style>
