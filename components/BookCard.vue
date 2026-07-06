<template>
  <a
    :href="`/books/${book.id}`"
    class="block bg-white rounded-2xl shadow-sm overflow-hidden hover:shadow-md transition-shadow active:scale-95"
  >
    <div class="aspect-[2/3] bg-gray-100 overflow-hidden relative">
      <img
        v-if="book.cover && !imgError"
        :src="book.cover"
        :alt="book.title"
        class="w-full h-full object-cover"
        loading="lazy"
        @error="imgError = true"
      />
      <div v-else class="w-full h-full flex items-center justify-center">
        <svg class="w-12 h-12 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      </div>
      <span :class="statusDotClass" class="absolute top-2 right-2 w-2.5 h-2.5 rounded-full shadow-sm"></span>
    </div>
    <div class="p-2.5">
      <p class="font-semibold text-gray-900 text-sm leading-tight line-clamp-2">{{ book.title }}</p>
      <p class="text-xs text-gray-500 mt-0.5 truncate">{{ book.authors[0] || 'Unknown Author' }}</p>
      <span class="inline-block mt-2 px-2 py-0.5 bg-blue-50 text-blue-700 text-xs rounded-full max-w-full truncate">
        {{ book.category }}
      </span>
    </div>
  </a>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import type { Book } from '../types/book';

const props = defineProps<{ book: Book }>();
const imgError = ref(false);

const statusDotClass = computed(() => ({
  'want-to-read': 'bg-gray-300',
  'reading': 'bg-amber-400',
  'read': 'bg-green-500',
}[props.book.status]));
</script>
