<template>
  <div class="space-y-3">

    <!-- v-show keeps <video> in DOM so the ref is always valid -->
    <div
      v-show="scanning"
      class="relative w-full rounded-2xl overflow-hidden bg-gray-900"
      style="aspect-ratio:4/3"
    >
      <video ref="videoRef" playsinline muted autoplay class="w-full h-full object-cover" />
      <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div class="border-2 border-white/70 rounded-md" style="width:75%;height:28%"></div>
      </div>
      <div v-if="loading" class="absolute inset-0 flex items-center justify-center bg-black/50">
        <div class="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
      </div>
      <p class="absolute bottom-3 inset-x-0 text-center text-white/60 text-xs">
        Hold barcode 10–20 cm away, keep still
      </p>
      <button
        @click="stopLive"
        class="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 text-white text-sm font-bold flex items-center justify-center"
      >✕</button>
    </div>

    <!-- Idle -->
    <template v-if="!scanning">
      <button
        @click="startLive"
        class="w-full bg-gray-900 rounded-2xl flex flex-col items-center justify-center gap-3 border-0 active:opacity-80"
        style="aspect-ratio:4/3"
      >
        <svg class="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
            d="M15 10l4.553-2.069A1 1 0 0121 8.82v6.36a1 1 0 01-1.447.894L15 14M3 8a2 2 0 00-2 2v4a2 2 0 002 2h9a2 2 0 002-2v-4a2 2 0 00-2-2H3z" />
        </svg>
        <span class="text-sm font-medium text-gray-300">Tap to scan barcode</span>
      </button>

      <!-- iOS photo fallback -->
      <template v-if="isIos">
        <p class="text-xs text-gray-400 text-center">
          {{ liveError ? 'Camera unavailable — take a photo instead:' : 'Or take a photo of the barcode:' }}
        </p>
        <label
          for="ios-capture"
          class="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-medium cursor-pointer active:opacity-80"
          :class="liveError ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
              d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          {{ photoProcessing ? 'Reading…' : 'Take photo of barcode' }}
        </label>
        <input id="ios-capture" type="file" accept="image/*" capture="environment" class="hidden" @change="handlePhoto" />
        <p v-if="photoError" class="text-red-500 text-xs text-center mt-1 px-2 leading-snug">{{ photoError }}</p>
      </template>

      <!-- Non-iOS denied -->
      <div v-if="!isIos && liveError" class="bg-gray-50 border border-gray-200 rounded-2xl p-4 text-center space-y-2">
        <p class="text-sm font-medium text-gray-800">Camera access blocked</p>
        <p class="text-xs text-gray-500">Allow camera in browser settings, then tap below.</p>
        <button @click="liveError = ''; startLive()" class="w-full bg-blue-600 text-white py-2 rounded-xl text-sm font-medium">
          Try Again
        </button>
      </div>
    </template>

  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue';

const emit = defineEmits<{ scan: [isbn: string] }>();

const isIos =
  typeof navigator !== 'undefined' &&
  (/iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

// Preload ZXing on mount so it is ready when the user taps
let reader: any = null;
onMounted(async () => {
  const [{ BrowserMultiFormatReader }, { DecodeHintType, BarcodeFormat }] = await Promise.all([
    import('@zxing/browser'),
    import('@zxing/library'),
  ]);
  const hints = new Map<any, any>();
  hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13, BarcodeFormat.EAN_8, BarcodeFormat.CODE_128]);
  hints.set(DecodeHintType.TRY_HARDER, true);
  reader = new BrowserMultiFormatReader(hints);
});

// ── Live scanner ──────────────────────────────────────────────────────
const videoRef = ref<HTMLVideoElement | null>(null);
const scanning = ref(false);
const loading = ref(false);
const liveError = ref('');
let activeStream: MediaStream | null = null;
let loopRunning = false;

async function startLive() {
  liveError.value = '';
  scanning.value = true;   // v-show makes the video element visible
  loading.value = true;
  await nextTick();        // wait for Vue to render it before touching the camera

  // Acquire stream
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
    });
  } catch {
    try {
      // Fallback without facingMode (some iOS devices reject 'environment')
      stream = await navigator.mediaDevices.getUserMedia({ video: true });
    } catch {
      scanning.value = false;
      loading.value = false;
      liveError.value = 'denied';
      return;
    }
  }

  activeStream = stream;
  const video = videoRef.value!;
  video.srcObject = stream;
  try { await video.play(); } catch {}
  loading.value = false;

  // Scan loop — decodeFromCanvas reads pixels directly, no JPEG conversion
  loopRunning = true;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;

  while (loopRunning) {
    if (video.readyState >= 2 && video.videoWidth > 0) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0);

      // Native BarcodeDetector where available (Chrome Android, some iOS 17+)
      if ('BarcodeDetector' in window) {
        try {
          const bd = new (window as any).BarcodeDetector({ formats: ['ean_13', 'ean_8', 'code_128'] });
          const hits: any[] = await bd.detect(canvas);
          if (hits.length > 0) { found(hits[0].rawValue); return; }
        } catch {}
      }

      // ZXing decodeFromCanvas — synchronous, reads canvas pixels directly
      if (reader) {
        try {
          const result = reader.decodeFromCanvas(canvas);
          found(result.getText());
          return;
        } catch {
          // NotFoundException on every empty frame — this is normal
        }
      }
    }
    await sleep(120);
  }
}

function found(code: string) {
  emit('scan', code);
  stopLive();
}

function stopLive() {
  loopRunning = false;
  activeStream?.getTracks().forEach(t => t.stop());
  activeStream = null;
  if (videoRef.value) videoRef.value.srcObject = null;
  scanning.value = false;
  loading.value = false;
}

onBeforeUnmount(() => stopLive());

// ── iOS photo fallback ────────────────────────────────────────────────
const photoProcessing = ref(false);
const photoError = ref('');

async function handlePhoto(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (!file) return;
  photoProcessing.value = true;
  photoError.value = '';
  try {
    const code = await decodePhotoFile(file);
    emit('scan', code);
  } catch {
    photoError.value = 'No barcode found. Get close (10–15 cm), good light, keep steady.';
  } finally {
    photoProcessing.value = false;
    (event.target as HTMLInputElement).value = '';
  }
}

async function decodePhotoFile(file: File): Promise<string> {
  // BarcodeDetector first (iOS 17+, Android Chrome)
  if ('BarcodeDetector' in window) {
    const bitmap = await createImageBitmap(file);
    try {
      const bd = new (window as any).BarcodeDetector({ formats: ['ean_13', 'ean_8', 'code_128'] });
      const hits: any[] = await bd.detect(bitmap);
      bitmap.close();
      if (hits.length > 0) return hits[0].rawValue;
    } catch { bitmap.close(); }
  }

  // ZXing with 4 rotations — covers EXIF orientation issues on iOS < 17
  const url = URL.createObjectURL(file);
  const img = await loadImage(url);
  URL.revokeObjectURL(url);

  if (!reader) {
    const [{ BrowserMultiFormatReader }, { DecodeHintType, BarcodeFormat }] = await Promise.all([
      import('@zxing/browser'),
      import('@zxing/library'),
    ]);
    const hints = new Map<any, any>();
    hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13, BarcodeFormat.EAN_8, BarcodeFormat.CODE_128]);
    hints.set(DecodeHintType.TRY_HARDER, true);
    reader = new BrowserMultiFormatReader(hints);
  }

  for (const angle of [0, 90, 270, 180]) {
    const canvas = rotateToCanvas(img, angle, 1280);
    try {
      const result = reader.decodeFromCanvas(canvas);
      return result.getText();
    } catch {}
  }

  throw new Error('not found');
}

// ── Utilities ─────────────────────────────────────────────────────────
function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = src;
  });
}

function rotateToCanvas(img: HTMLImageElement, deg: number, maxDim: number): HTMLCanvasElement {
  const swapped = deg === 90 || deg === 270;
  const sw = swapped ? img.height : img.width;
  const sh = swapped ? img.width : img.height;
  const scale = Math.min(1, maxDim / Math.max(sw, sh));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(sw * scale);
  canvas.height = Math.round(sh * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((deg * Math.PI) / 180);
  ctx.drawImage(img, (-img.width * scale) / 2, (-img.height * scale) / 2, img.width * scale, img.height * scale);
  return canvas;
}

function sleep(ms: number) {
  return new Promise(r => setTimeout(r, ms));
}
</script>
