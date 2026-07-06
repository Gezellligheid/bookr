<template>
  <div class="px-4 pt-6 pb-4">
    <div class="flex items-center justify-between mb-5">
      <h1 class="text-2xl font-bold text-gray-900">My Library</h1>
      <span class="text-sm text-gray-400">{{ filteredBooks.length }} book{{ filteredBooks.length !== 1 ? 's' : '' }}</span>
    </div>

    <!-- Status filter tabs -->
    <div class="flex gap-2 overflow-x-auto pb-2 mb-3 no-scrollbar">
      <button
        v-for="s in STATUS_FILTERS"
        :key="s.value ?? 'all'"
        @click="activeStatus = s.value"
        class="px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap flex-shrink-0 transition-colors"
        :class="activeStatus === s.value
          ? 'bg-blue-600 text-white'
          : 'bg-white text-gray-600 border border-gray-200'"
      >
        {{ s.label }}
      </button>
    </div>

    <!-- Category chips (only when there are multiple) -->
    <div v-if="allCategories.length > 2" class="flex gap-2 overflow-x-auto pb-2 mb-5 no-scrollbar">
      <button
        v-for="cat in allCategories"
        :key="cat"
        @click="activeCategory = cat"
        class="px-3 py-1 rounded-full text-xs whitespace-nowrap flex-shrink-0 transition-colors"
        :class="activeCategory === cat
          ? 'bg-gray-900 text-white'
          : 'bg-white text-gray-500 border border-gray-100'"
      >
        {{ cat }}
      </button>
    </div>

    <!-- Loading skeleton -->
    <div v-if="authLoading || booksLoading" class="grid grid-cols-2 gap-3">
      <div v-for="i in 6" :key="i" class="bg-white rounded-2xl animate-pulse" style="aspect-ratio: 2/3.4" />
    </div>

    <!-- Empty library -->
    <div v-else-if="books.length === 0" class="text-center py-16">
      <svg class="w-16 h-16 text-gray-200 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
      <p class="text-gray-500 mb-2">No books yet</p>
      <a href="/add" class="text-blue-600 font-semibold text-sm">Add your first book</a>
    </div>

    <!-- No match for active filter -->
    <div v-else-if="filteredBooks.length === 0" class="text-center py-10 text-gray-400 text-sm">
      No books match this filter.
    </div>

    <!-- Book grid -->
    <div v-else class="grid grid-cols-2 gap-3">
      <BookCard v-for="book in filteredBooks" :key="book.id" :book="book" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { books, booksLoading } from '../../composables/useBooks';
import { authLoading } from '../../composables/useAuth';
import BookCard from '../../components/BookCard.vue';
import type { ReadingStatus } from '../../types/book';

const STATUS_FILTERS = [
  { value: null as ReadingStatus | null, label: 'All' },
  { value: 'want-to-read' as ReadingStatus, label: 'Want to Read' },
  { value: 'reading' as ReadingStatus, label: 'Reading' },
  { value: 'read' as ReadingStatus, label: 'Read' },
];

const activeStatus = ref<ReadingStatus | null>(null);
const activeCategory = ref('All');

const allCategories = computed(() => {
  const cats = new Set(books.value.map(b => b.category));
  return ['All', ...cats];
});

const filteredBooks = computed(() =>
  books.value.filter(b =>
    (!activeStatus.value || b.status === activeStatus.value) &&
    (activeCategory.value === 'All' || b.category === activeCategory.value)
  )
);
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
</style>
