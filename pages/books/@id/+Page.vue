<template>
  <div class="px-4 pt-5 pb-4">
    <button onclick="history.back()" class="flex items-center gap-1 text-blue-600 text-sm mb-5">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
      </svg>
      Back
    </button>

    <!-- Loading -->
    <div v-if="booksLoading" class="space-y-4">
      <div class="h-36 bg-white rounded-2xl animate-pulse" />
      <div class="h-10 bg-white rounded-xl animate-pulse" />
      <div class="h-10 bg-white rounded-xl animate-pulse" />
    </div>

    <!-- Book found -->
    <div v-else-if="book">
      <div class="flex gap-4 mb-6">
        <img
          v-if="book.cover"
          :src="book.cover"
          :alt="book.title"
          class="w-28 rounded-xl shadow-md flex-shrink-0 object-cover"
        />
        <div class="min-w-0">
          <h1 class="text-xl font-bold text-gray-900 leading-snug">{{ book.title }}</h1>
          <p class="text-gray-500 text-sm mt-1">{{ book.authors.join(', ') || 'Unknown Author' }}</p>
          <p class="text-xs text-gray-400 mt-1">ISBN: {{ book.isbn }}</p>
        </div>
      </div>

      <!-- Status -->
      <label class="block text-sm font-semibold text-gray-700 mb-2">Reading status</label>
      <div class="flex gap-2 mb-5">
        <button
          v-for="s in STATUS_OPTIONS"
          :key="s.value"
          @click="handleStatusUpdate(s.value)"
          class="flex-1 py-2.5 rounded-xl text-sm font-medium border transition-colors"
          :class="book.status === s.value
            ? 'bg-blue-600 text-white border-blue-600'
            : 'bg-white text-gray-600 border-gray-200'"
        >
          {{ s.label }}
        </button>
      </div>

      <!-- Category -->
      <label class="block text-sm font-semibold text-gray-700 mb-2">Category</label>
      <input
        :value="book.category"
        @change="handleCategoryUpdate(($event.target as HTMLInputElement).value)"
        type="text"
        class="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm mb-5 bg-white focus:outline-none focus:border-blue-400"
      />

      <!-- Notes -->
      <label class="block text-sm font-semibold text-gray-700 mb-2">Notes</label>
      <textarea
        :value="book.notes ?? ''"
        @change="handleNotesUpdate(($event.target as HTMLTextAreaElement).value)"
        rows="4"
        placeholder="Your thoughts on this book..."
        class="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm mb-7 resize-none bg-white focus:outline-none focus:border-blue-400"
      />

      <!-- Bookcase -->
      <label class="block text-sm font-semibold text-gray-700 mb-3">Bookcase location <span class="font-normal text-gray-400">(optional)</span></label>
      <BookcasePicker
        :model-value="book.bookcaseId ? { bookcaseId: book.bookcaseId, shelf: book.shelf ?? 0 } : null"
        :exclude-book-id="bookId"
        @update:model-value="handleBookcaseUpdate"
      />

      <!-- Delete -->
      <button
        @click="handleDelete"
        class="w-full mt-7 py-3 text-red-500 border border-red-100 rounded-2xl text-sm font-medium bg-red-50 hover:bg-red-100 transition-colors"
      >
        Remove from Library
      </button>
    </div>

    <!-- Not found -->
    <div v-else class="text-center py-16 text-gray-400">
      <p class="mb-2">Book not found.</p>
      <a href="/" class="text-blue-600 font-medium text-sm">Back to Library</a>
    </div>
  </div>
</template>

<script setup lang="ts">
import { inject, computed } from 'vue';
import BookcasePicker from '../../../components/BookcasePicker.vue';
import { usePageContext } from 'vike-vue/usePageContext';
import { books, booksLoading, updateBook, deleteBook } from '../../../composables/useBooks';
import type { ReadingStatus } from '../../../types/book';
import type { User } from 'firebase/auth';
import type { Ref } from 'vue';

const { user } = inject<{ user: Ref<User | null> }>('auth')!;
const pageContext = usePageContext();
const bookId = pageContext.routeParams.id as string;

const book = computed(() => books.value.find(b => b.id === bookId) ?? null);

const STATUS_OPTIONS = [
  { value: 'want-to-read' as ReadingStatus, label: 'Want to Read' },
  { value: 'reading' as ReadingStatus, label: 'Reading' },
  { value: 'read' as ReadingStatus, label: 'Read' },
];

function handleStatusUpdate(status: ReadingStatus) {
  if (!user.value) return;
  updateBook(user.value.uid, bookId, { status });
}

function handleCategoryUpdate(category: string) {
  if (!user.value || !category.trim()) return;
  updateBook(user.value.uid, bookId, { category: category.trim() });
}

function handleNotesUpdate(notes: string) {
  if (!user.value) return;
  updateBook(user.value.uid, bookId, { notes });
}

function handleBookcaseUpdate(val: { bookcaseId: string; shelf: number } | null) {
  if (!user.value) return;
  updateBook(user.value.uid, bookId, {
    bookcaseId: val?.bookcaseId ?? '',
    shelf: val?.shelf ?? 0,
  });
}

async function handleDelete() {
  if (!user.value) return;
  if (!confirm('Remove this book from your library?')) return;
  await deleteBook(user.value.uid, bookId);
  window.location.href = '/';
}
</script>
