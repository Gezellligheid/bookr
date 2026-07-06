<template>
  <div class="px-4 pt-6 pb-4">
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold text-gray-900">Bookcases</h1>
      <button
        @click="showAddSheet = true"
        class="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center text-xl font-light shadow"
      >+</button>
    </div>

    <!-- Loading -->
    <div v-if="bookcasesLoading" class="space-y-6">
      <div v-for="i in 2" :key="i" class="h-64 bg-white rounded-2xl animate-pulse" />
    </div>

    <!-- Empty -->
    <div v-else-if="bookcases.length === 0" class="text-center py-20">
      <div class="text-6xl mb-4">📚</div>
      <p class="text-gray-500 mb-1">No bookcases yet</p>
      <p class="text-gray-400 text-sm mb-5">Create a bookcase to organise your library by location.</p>
      <button @click="showAddSheet = true" class="bg-blue-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium">
        Add bookcase
      </button>
    </div>

    <!-- Bookcase list -->
    <div v-else class="space-y-8">
      <div v-for="bc in bookcases" :key="bc.id">

        <!-- Header row -->
        <div class="flex items-center gap-2 mb-3">
          <template v-if="editingId === bc.id">
            <input
              v-model="editName"
              @keyup.enter="saveEdit(bc.id)"
              @blur="saveEdit(bc.id)"
              class="flex-1 border border-blue-400 rounded-lg px-3 py-1.5 text-sm font-semibold focus:outline-none"
              autofocus
            />
          </template>
          <template v-else>
            <h2 class="text-base font-semibold text-gray-800 flex-1">{{ bc.name }}</h2>
          </template>

          <!-- Shelf count stepper -->
          <div class="flex items-center gap-1 bg-gray-100 rounded-lg px-1 py-0.5">
            <button
              @click="changeShelfCount(bc, -1)"
              :disabled="(bc.shelves ?? 6) <= 1"
              class="w-6 h-6 flex items-center justify-center text-gray-500 disabled:opacity-30 font-bold"
            >−</button>
            <span class="text-xs font-semibold text-gray-600 w-4 text-center">{{ bc.shelves ?? 6 }}</span>
            <button
              @click="changeShelfCount(bc, +1)"
              :disabled="(bc.shelves ?? 6) >= 12"
              class="w-6 h-6 flex items-center justify-center text-gray-500 disabled:opacity-30 font-bold"
            >+</button>
          </div>

          <!-- Edit name -->
          <button @click="startEdit(bc)" class="text-gray-300 active:text-gray-500 p-1">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>

          <!-- Delete -->
          <button @click="confirmDelete(bc.id)" class="text-red-300 active:text-red-500 p-1">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>

          <span class="text-xs text-gray-400">{{ countBooks(bc.id) }} book{{ countBooks(bc.id) !== 1 ? 's' : '' }}</span>
        </div>

        <!-- Billy bookshelf -->
        <div class="bookcase">
          <div v-for="shelfNum in (bc.shelves ?? 6)" :key="shelfNum" class="shelf-row">
            <span class="shelf-label">{{ shelfNum }}</span>
            <div class="shelf-books">
              <div
                v-for="book in booksOnShelf(bc.id, shelfNum)"
                :key="book.id"
                class="book-spine"
                :style="spineStyle(book)"
                :title="book.title"
                @click="goToBook(book.id)"
              />
            </div>
            <div class="shelf-plank" />
          </div>
        </div>

        <!-- Unshelved books in this bookcase -->
        <div v-if="unshelvedBooks(bc.id).length > 0" class="mt-2">
          <p class="text-xs text-gray-400 mb-1">Unassigned shelf:</p>
          <div class="flex flex-wrap gap-2">
            <a
              v-for="book in unshelvedBooks(bc.id)"
              :key="book.id"
              :href="`/books/${book.id}`"
              class="text-xs bg-white border border-gray-200 rounded-full px-2.5 py-1 text-gray-700 truncate max-w-[140px]"
            >{{ book.title }}</a>
          </div>
        </div>
      </div>
    </div>

    <!-- Add bookcase bottom sheet -->
    <div v-if="showAddSheet" class="fixed inset-0 z-[60] flex flex-col justify-end">
      <div class="absolute inset-0 bg-black/40" @click="showAddSheet = false" />
      <div class="relative bg-white rounded-t-2xl p-5 pb-8 max-w-xl mx-auto w-full">
        <h2 class="text-base font-semibold text-gray-900 mb-4">New bookcase</h2>

        <label class="block text-sm text-gray-600 mb-1">Name</label>
        <input
          v-model="newName"
          @keyup.enter="createBookcase"
          placeholder="e.g. Living room, Bedroom…"
          class="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm mb-4 focus:outline-none focus:border-blue-400"
          autofocus
        />

        <label class="block text-sm text-gray-600 mb-2">Number of shelves</label>
        <div class="flex items-center gap-4 mb-5">
          <button
            @click="newShelves = Math.max(1, newShelves - 1)"
            class="w-10 h-10 rounded-full bg-gray-100 text-gray-700 text-xl font-bold flex items-center justify-center"
          >−</button>
          <span class="text-2xl font-bold text-gray-800 w-8 text-center">{{ newShelves }}</span>
          <button
            @click="newShelves = Math.min(12, newShelves + 1)"
            class="w-10 h-10 rounded-full bg-gray-100 text-gray-700 text-xl font-bold flex items-center justify-center"
          >+</button>
          <span class="text-sm text-gray-400">planks</span>
        </div>

        <button
          @click="createBookcase"
          :disabled="!newName.trim() || creating"
          class="w-full bg-blue-600 text-white py-3 rounded-xl text-sm font-semibold disabled:opacity-40"
        >{{ creating ? 'Creating…' : 'Create' }}</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { inject, ref } from 'vue';
import {
  bookcases, bookcasesLoading,
  addBookcase, updateBookcase, deleteBookcase,
} from '../../composables/useBookcases';
import { books } from '../../composables/useBooks';
import type { Bookcase } from '../../types/bookcase';
import type { Book } from '../../types/book';
import type { User } from 'firebase/auth';
import type { Ref } from 'vue';

const { user } = inject<{ user: Ref<User | null> }>('auth')!;

// ── Add ──────────────────────────────────────────────────────────────
const showAddSheet = ref(false);
const newName = ref('');
const newShelves = ref(6);
const creating = ref(false);

async function createBookcase() {
  if (!newName.value.trim() || !user.value) return;
  creating.value = true;
  try {
    await addBookcase(user.value.uid, newName.value, newShelves.value);
  } finally {
    creating.value = false;
    newName.value = '';
    newShelves.value = 6;
    showAddSheet.value = false;
  }
}

// ── Edit name ────────────────────────────────────────────────────────
const editingId = ref('');
const editName = ref('');

function startEdit(bc: Bookcase) { editingId.value = bc.id; editName.value = bc.name; }

async function saveEdit(id: string) {
  if (!editName.value.trim() || !user.value) { editingId.value = ''; return; }
  await updateBookcase(user.value.uid, id, { name: editName.value.trim() });
  editingId.value = '';
}

// ── Shelf count ──────────────────────────────────────────────────────
async function changeShelfCount(bc: Bookcase, delta: number) {
  if (!user.value) return;
  const next = Math.min(12, Math.max(1, (bc.shelves ?? 6) + delta));
  await updateBookcase(user.value.uid, bc.id, { shelves: next });
}

// ── Delete ───────────────────────────────────────────────────────────
async function confirmDelete(id: string) {
  if (!confirm('Delete this bookcase? Books will not be deleted, just unassigned.')) return;
  if (!user.value) return;
  await deleteBookcase(user.value.uid, id);
}

// ── Helpers ──────────────────────────────────────────────────────────
function booksOnShelf(bookcaseId: string, shelf: number): Book[] {
  return books.value.filter(b => b.bookcaseId === bookcaseId && b.shelf === shelf);
}
function unshelvedBooks(bookcaseId: string): Book[] {
  return books.value.filter(b => b.bookcaseId === bookcaseId && !b.shelf);
}
function countBooks(bookcaseId: string): number {
  return books.value.filter(b => b.bookcaseId === bookcaseId).length;
}
function goToBook(id: string) { window.location.href = `/books/${id}`; }

function spineStyle(book: Book) {
  const colors = [
    '#922b21','#784212','#1a5276','#145a32','#512e5f',
    '#7d6608','#1b4f72','#17202a','#6e2f1a','#154360',
    '#0e6655','#4a235a','#7b241c','#1f618d','#196f3d',
  ];
  let hash = 0;
  for (let i = 0; i < book.id.length; i++) hash = book.id.charCodeAt(i) + ((hash << 5) - hash);
  const heights = [34, 40, 28, 46, 36, 42, 30, 44, 32, 38];
  return {
    background: colors[Math.abs(hash) % colors.length],
    height: `${heights[Math.abs(hash >> 3) % heights.length]}px`,
  };
}
</script>

<style scoped>
.bookcase {
  background: #3d2008;
  border-radius: 6px;
  padding: 6px 10px 12px;
  border: 5px solid #2c1505;
  border-bottom-width: 12px;
  display: flex;
  flex-direction: column;
  position: relative;
}
.bookcase::before,
.bookcase::after {
  content: '';
  position: absolute;
  top: 6px;
  bottom: 12px;
  width: 9px;
  background: linear-gradient(to right, #2c1505, #5c3110);
}
.bookcase::before { left: 5px; }
.bookcase::after  { right: 5px; background: linear-gradient(to left, #2c1505, #5c3110); }

.shelf-row {
  position: relative;
  display: flex;
  align-items: flex-end;
  gap: 2px;
  padding: 8px 18px 0;
  min-height: 60px;
}

.shelf-label {
  position: absolute;
  left: 6px;
  bottom: 10px;
  font-size: 9px;
  font-weight: 700;
  color: rgba(255,255,255,0.3);
  line-height: 1;
}

.shelf-books {
  display: flex;
  align-items: flex-end;
  gap: 2px;
  flex: 1;
  flex-wrap: wrap;
}

.book-spine {
  width: 14px;
  border-radius: 2px 2px 0 0;
  flex-shrink: 0;
  cursor: pointer;
  transition: opacity 0.15s;
}
.book-spine:hover { opacity: 0.75; }

.shelf-plank {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 9px;
  background: linear-gradient(to bottom, #8b5e3c 0%, #6b4226 50%, #4a2d18 100%);
}
</style>
