<template>
  <nav class="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex z-50">
    <!-- Profile sheet backdrop + card -->
    <div v-if="profileOpen" class="fixed inset-0 z-[60]" @click="profileOpen = false">
      <div class="absolute inset-0 bg-black/20" />
      <div
        class="absolute bottom-0 left-0 right-0 pb-safe"
        @click.stop
      >
        <div class="bg-white rounded-t-2xl shadow-xl p-5 pb-8 max-w-xl mx-auto">
          <div class="flex items-center gap-3 mb-4">
            <img v-if="user?.photoURL" :src="user.photoURL" class="w-10 h-10 rounded-full" alt="Profile" />
            <div>
              <p class="font-semibold text-gray-900 text-sm">{{ user?.displayName }}</p>
              <p class="text-xs text-gray-500">{{ user?.email }}</p>
            </div>
          </div>
          <button
            @click="handleSignOut"
            class="w-full py-2.5 text-red-600 border border-red-100 rounded-xl text-sm font-medium bg-red-50"
          >Sign out</button>
        </div>
      </div>
    </div>

    <!-- Library -->
    <a href="/" class="flex-1 flex flex-col items-center py-2 gap-0.5 text-xs font-medium transition-colors"
      :class="isActive('/') ? 'text-blue-600' : 'text-gray-400'">
      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
          d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
      Library
    </a>

    <!-- Add -->
    <a href="/add" class="flex-1 flex flex-col items-center py-2 gap-0.5 text-xs font-medium transition-colors"
      :class="isActive('/add') ? 'text-blue-600' : 'text-gray-400'">
      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
      </svg>
      Add
    </a>

    <!-- Bookcases -->
    <a href="/bookcases" class="flex-1 flex flex-col items-center py-2 gap-0.5 text-xs font-medium transition-colors"
      :class="isActive('/bookcases') ? 'text-blue-600' : 'text-gray-400'">
      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <rect x="3" y="3" width="18" height="4" rx="1" stroke-width="2" stroke-linecap="round" />
        <rect x="3" y="10" width="18" height="4" rx="1" stroke-width="2" stroke-linecap="round" />
        <rect x="3" y="17" width="18" height="4" rx="1" stroke-width="2" stroke-linecap="round" />
      </svg>
      Shelves
    </a>

    <!-- Profile -->
    <button class="flex-1 flex flex-col items-center py-2 gap-0.5 text-xs font-medium text-gray-400"
      @click="profileOpen = !profileOpen">
      <img v-if="user?.photoURL" :src="user.photoURL" class="w-6 h-6 rounded-full" alt="Profile" />
      <svg v-else class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
      Profile
    </button>
  </nav>
</template>

<script setup lang="ts">
import { inject, ref } from 'vue';
import { usePageContext } from 'vike-vue/usePageContext';
import type { User } from 'firebase/auth';
import type { Ref } from 'vue';

const { user, signOut } = inject<{ user: Ref<User | null>; signOut: () => Promise<void> }>('auth')!;
const pageContext = usePageContext();
const profileOpen = ref(false);

function isActive(path: string) {
  if (path === '/') return pageContext.urlPathname === '/';
  return pageContext.urlPathname.startsWith(path);
}

async function handleSignOut() {
  profileOpen.value = false;
  await signOut();
}
</script>
