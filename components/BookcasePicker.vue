<template>
  <div>
    <!-- No bookcases yet -->
    <div v-if="bookcases.length === 0" class="text-center py-5 bg-gray-50 rounded-2xl">
      <p class="text-gray-500 text-sm mb-2">No bookcases yet</p>
      <a href="/bookcases" class="text-blue-600 text-sm font-medium">Create your first bookcase →</a>
    </div>

    <div v-else>
      <!-- Bookcase tabs -->
      <div class="flex gap-2 overflow-x-auto pb-2 no-scrollbar mb-4">
        <button
          v-for="bc in bookcases"
          :key="bc.id"
          @click="activeId = bc.id"
          class="px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap flex-shrink-0 transition-colors"
          :class="activeId === bc.id ? 'bg-amber-800 text-white' : 'bg-amber-50 text-amber-900 border border-amber-200'"
        >
          {{ bc.name }}
        </button>
      </div>

      <!-- Billy bookshelf visual -->
      <div v-if="activeBookcase" class="bookcase-wrap">
        <!-- Header with name -->
        <p class="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          Tap a shelf to place the book
        </p>

        <div class="bookcase">
          <div
            v-for="shelfNum in (activeBookcase.shelves ?? 6)"
            :key="shelfNum"
            class="shelf-row"
            :class="{ 'shelf-row--active': modelValue?.bookcaseId === activeId && modelValue?.shelf === shelfNum }"
            @click="pick(shelfNum)"
          >
            <!-- Left: shelf number -->
            <span class="shelf-label">{{ shelfNum }}</span>

            <!-- Books standing on the shelf -->
            <div class="shelf-books">
              <div
                v-for="book in booksOnShelf(activeId, shelfNum)"
                :key="book.id"
                class="book-spine"
                :style="spineStyle(book)"
                :title="book.title"
              />
              <!-- The book being placed shows a pulsing placeholder -->
              <div
                v-if="modelValue?.bookcaseId === activeId && modelValue?.shelf === shelfNum"
                class="book-spine book-spine--new"
              />
            </div>

            <!-- Shelf plank surface -->
            <div class="shelf-plank" />
          </div>
        </div>

        <!-- Clear selection -->
        <button
          v-if="modelValue?.bookcaseId"
          @click="$emit('update:modelValue', null)"
          class="mt-2 text-xs text-gray-400 w-full text-center"
        >
          Remove from bookcase
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { bookcases } from '../composables/useBookcases';
import { books } from '../composables/useBooks';
import type { Book } from '../types/book';

const props = defineProps<{
  modelValue: { bookcaseId: string; shelf: number } | null;
  excludeBookId?: string; // don't show current book on the shelf
}>();
const emit = defineEmits<{
  'update:modelValue': [value: { bookcaseId: string; shelf: number } | null];
}>();

const activeId = ref(props.modelValue?.bookcaseId ?? bookcases.value[0]?.id ?? '');
const activeBookcase = computed(() => bookcases.value.find(b => b.id === activeId.value));

function booksOnShelf(bookcaseId: string, shelf: number) {
  return books.value.filter(
    b => b.bookcaseId === bookcaseId && b.shelf === shelf && b.id !== props.excludeBookId
  );
}

function pick(shelfNum: number) {
  if (props.modelValue?.bookcaseId === activeId.value && props.modelValue?.shelf === shelfNum) {
    emit('update:modelValue', null); // deselect on re-tap
  } else {
    emit('update:modelValue', { bookcaseId: activeId.value, shelf: shelfNum });
  }
}

function spineStyle(book: Book) {
  const colors = [
    '#c0392b','#d35400','#d4ac0d','#1e8449','#148f77',
    '#1a5276','#6c3483','#c0392b','#2e86c1','#784212',
    '#17202a','#1b4f72','#7d6608','#145a32','#512e5f',
  ];
  let hash = 0;
  for (let i = 0; i < book.id.length; i++) {
    hash = book.id.charCodeAt(i) + ((hash << 5) - hash);
  }
  const color = colors[Math.abs(hash) % colors.length];
  // Vary heights a little for visual interest
  const heights = [36, 42, 30, 46, 34, 40, 28, 44];
  const h = heights[Math.abs(hash >> 3) % heights.length];
  return { background: color, height: `${h}px` };
}
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

.bookcase {
  background: #3d2008;
  border-radius: 6px;
  padding: 6px 8px 10px;
  border: 5px solid #2c1505;
  border-bottom-width: 10px;
  display: flex;
  flex-direction: column;
  gap: 0;
  position: relative;
}

/* Left & right inner walls */
.bookcase::before,
.bookcase::after {
  content: '';
  position: absolute;
  top: 6px;
  bottom: 10px;
  width: 7px;
  background: linear-gradient(to right, #3d2008, #5c3110);
  border-radius: 2px;
}
.bookcase::before { left: 4px; }
.bookcase::after  { right: 4px; background: linear-gradient(to left, #3d2008, #5c3110); }

.shelf-row {
  position: relative;
  display: flex;
  align-items: flex-end;
  gap: 2px;
  padding: 6px 14px 0;
  cursor: pointer;
  border-radius: 3px;
  transition: background 0.15s;
  min-height: 56px;
}
.shelf-row:hover { background: rgba(255,255,255,0.06); }
.shelf-row--active { background: rgba(255,220,100,0.15); }

.shelf-label {
  position: absolute;
  left: 4px;
  bottom: 10px;
  font-size: 9px;
  font-weight: 700;
  color: rgba(255,255,255,0.3);
  width: 10px;
  text-align: center;
  line-height: 1;
}

.shelf-books {
  display: flex;
  align-items: flex-end;
  gap: 2px;
  flex: 1;
  min-height: 40px;
}

.book-spine {
  width: 13px;
  border-radius: 2px 2px 0 0;
  flex-shrink: 0;
  opacity: 0.95;
}

.book-spine--new {
  background: rgba(255,255,255,0.6) !important;
  height: 38px !important;
  animation: pulse-spine 1s ease-in-out infinite;
}

@keyframes pulse-spine {
  0%, 100% { opacity: 0.5; }
  50% { opacity: 1; }
}

.shelf-plank {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 8px;
  background: linear-gradient(to bottom, #8b5e3c 0%, #6b4226 60%, #4a2d18 100%);
  border-radius: 1px;
}
</style>
