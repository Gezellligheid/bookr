<template>
  <div class="px-4 pt-6 pb-4">
    <h1 class="text-2xl font-bold text-gray-900 mb-6">Add Book</h1>

    <!-- Step 1: Scan or enter ISBN -->
    <div v-if="step === 'scan'">
      <BarcodeScanner @scan="handleIsbn" />

      <div class="mt-6">
        <p class="text-center text-gray-400 text-xs uppercase tracking-widest mb-3">or enter manually</p>
        <div class="flex gap-2">
          <input
            v-model="manualIsbn"
            type="text"
            inputmode="numeric"
            placeholder="ISBN-13 (e.g. 9780141439518)"
            class="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:border-blue-400"
            @keyup.enter="handleIsbn(manualIsbn)"
          />
          <button
            @click="handleIsbn(manualIsbn)"
            :disabled="!manualIsbn.trim() || lookupLoading"
            class="bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium disabled:opacity-40"
          >
            {{ lookupLoading ? '...' : 'Look up' }}
          </button>
        </div>
      </div>

      <div v-if="lookupLoading" class="flex items-center justify-center gap-2 mt-4 text-gray-400 text-sm">
        <div class="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        Looking up book...
      </div>
      <p v-if="lookupError" class="text-red-500 text-sm mt-3 text-center leading-snug">{{ lookupError }}</p>
    </div>

    <!-- Step 2: Confirm + categorize -->
    <div v-else-if="step === 'confirm' && bookData">
      <!-- Book preview -->
      <div class="flex gap-4 mb-6 bg-white rounded-2xl p-4 shadow-sm">
        <img
          v-if="bookData.cover"
          :src="bookData.cover"
          :alt="bookData.title"
          class="w-20 rounded-lg shadow-sm flex-shrink-0 object-cover"
        />
        <div class="min-w-0">
          <h2 class="font-bold text-gray-900 leading-snug">{{ bookData.title }}</h2>
          <p class="text-sm text-gray-500 mt-0.5">{{ bookData.authors.join(', ') || 'Unknown Author' }}</p>
          <p class="text-xs text-gray-400 mt-1">ISBN: {{ bookData.isbn }}</p>
        </div>
      </div>

      <!-- Category -->
      <label class="block text-sm font-semibold text-gray-700 mb-2">Category</label>
      <div class="flex flex-wrap gap-2 mb-3">
        <button
          v-for="cat in PRESET_CATEGORIES"
          :key="cat"
          @click="selectedCategory = cat; customCategory = ''"
          class="px-3 py-1.5 rounded-full text-sm border transition-colors"
          :class="selectedCategory === cat && !customCategory
            ? 'bg-blue-600 text-white border-blue-600'
            : 'bg-white text-gray-600 border-gray-200'"
        >
          {{ cat }}
        </button>
      </div>
      <input
        v-model="customCategory"
        type="text"
        placeholder="Or type a custom category..."
        class="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm mb-5 bg-white focus:outline-none focus:border-blue-400"
      />

      <!-- Status -->
      <label class="block text-sm font-semibold text-gray-700 mb-2">Reading status</label>
      <div class="flex gap-2 mb-6">
        <button
          v-for="s in STATUS_OPTIONS"
          :key="s.value"
          @click="selectedStatus = s.value"
          class="flex-1 py-2.5 rounded-xl text-sm font-medium border transition-colors"
          :class="selectedStatus === s.value
            ? 'bg-blue-600 text-white border-blue-600'
            : 'bg-white text-gray-600 border-gray-200'"
        >
          {{ s.label }}
        </button>
      </div>

      <!-- Bookcase (optional) -->
      <div class="mb-7">
        <div class="flex items-center justify-between mb-3">
          <label class="text-sm font-semibold text-gray-700">Place on bookcase <span class="font-normal text-gray-400">(optional)</span></label>
          <span v-if="bookcaseAssignment" class="text-xs text-amber-700 font-medium">
            Shelf {{ bookcaseAssignment.shelf }}
          </span>
        </div>
        <BookcasePicker v-model="bookcaseAssignment" />
      </div>

      <p v-if="saveError" class="text-red-500 text-sm text-center leading-snug px-1 mb-2">{{ saveError }}</p>

      <button
        @click="saveBook"
        :disabled="saving"
        class="w-full bg-blue-600 text-white py-3.5 rounded-2xl font-semibold text-sm disabled:opacity-50"
      >
        {{ saving ? 'Saving...' : 'Add to Library' }}
      </button>
      <button
        @click="step = 'scan'; bookData = null; lookupError = ''"
        class="w-full text-gray-400 text-sm py-3 mt-1"
      >
        Scan a different book
      </button>
    </div>

    <!-- Step 3: Success -->
    <div v-else-if="step === 'saved'" class="text-center py-14">
      <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h2 class="text-xl font-bold text-gray-900 mb-1">Added to Library</h2>
      <p class="text-gray-500 text-sm mb-8 px-4 line-clamp-2">{{ savedTitle }}</p>
      <a
        href="/"
        class="block w-full bg-blue-600 text-white py-3.5 rounded-2xl font-semibold text-sm text-center mb-3"
      >
        View Library
      </a>
      <button @click="resetForm" class="text-gray-400 text-sm">Add another book</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { inject, ref } from 'vue';
import BarcodeScanner from '../../components/BarcodeScanner.vue';
import BookcasePicker from '../../components/BookcasePicker.vue';
import { PRESET_CATEGORIES } from '../../lib/categories';
import { lookupByISBN, type BookData } from '../../lib/bookLookup';
import { addBook } from '../../composables/useBooks';
import type { ReadingStatus } from '../../types/book';
import type { User } from 'firebase/auth';
import type { Ref } from 'vue';

const { user } = inject<{ user: Ref<User | null> }>('auth')!;

type Step = 'scan' | 'confirm' | 'saved';

const step = ref<Step>('scan');
const manualIsbn = ref('');
const bookData = ref<BookData | null>(null);
const lookupLoading = ref(false);
const lookupError = ref('');
const selectedCategory = ref<string>(PRESET_CATEGORIES[0]);
const customCategory = ref('');
const selectedStatus = ref<ReadingStatus>('want-to-read');
const bookcaseAssignment = ref<{ bookcaseId: string; shelf: number } | null>(null);
const saving = ref(false);
const saveError = ref('');
const savedTitle = ref('');

const STATUS_OPTIONS = [
  { value: 'want-to-read' as ReadingStatus, label: 'Want to Read' },
  { value: 'reading' as ReadingStatus, label: 'Reading' },
  { value: 'read' as ReadingStatus, label: 'Read' },
];

async function handleIsbn(isbn: string) {
  const cleaned = isbn.trim().replace(/[-\s]/g, '');
  if (!cleaned) return;
  lookupLoading.value = true;
  lookupError.value = '';
  try {
    bookData.value = await lookupByISBN(cleaned);
    step.value = 'confirm';
  } catch {
    lookupError.value = `Could not find a book for ISBN "${cleaned}". Please check the number and try again.`;
  } finally {
    lookupLoading.value = false;
  }
}

async function saveBook() {
  if (!bookData.value || !user.value) return;
  saving.value = true;
  saveError.value = '';
  const category = customCategory.value.trim() || selectedCategory.value;
  try {
    const write = addBook(user.value.uid, {
      isbn: bookData.value.isbn,
      title: bookData.value.title,
      authors: bookData.value.authors,
      cover: bookData.value.cover,
      category,
      status: selectedStatus.value,
      notes: '',
      ...(bookcaseAssignment.value ?? {}),
    });
    const timeout = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('timeout')), 10_000)
    );
    await Promise.race([write, timeout]);
    savedTitle.value = bookData.value.title;
    step.value = 'saved';
  } catch (err: any) {
    const code = err?.code ?? '';
    if (err?.message === 'timeout') {
      saveError.value = 'Request timed out. Check Firebase setup and internet connection.';
    } else if (code === 'permission-denied') {
      saveError.value = 'Permission denied — update your Firestore security rules.';
    } else {
      saveError.value = `Save failed: ${err?.message ?? 'unknown error'}`;
    }
  } finally {
    saving.value = false;
  }
}

function resetForm() {
  step.value = 'scan';
  bookData.value = null;
  manualIsbn.value = '';
  lookupError.value = '';
  selectedCategory.value = PRESET_CATEGORIES[0];
  customCategory.value = '';
  selectedStatus.value = 'want-to-read';
  bookcaseAssignment.value = null;
  saveError.value = '';
}
</script>
