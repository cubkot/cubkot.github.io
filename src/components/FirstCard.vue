<template>
  <div class="card-container">
    <div
      class="slide"
      :class="{ spinning: isSpinning }"
      title="Открыть случайную мангу"
      @click="openRandomManga"
    >
      <svg class="star-cover" viewBox="0 0 240 240" xmlns="http://w3.org">
        <defs>
          <radialGradient id="starGrad" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stop-color="#fff9db" />
            <stop offset="55%" stop-color="#ffd43b" />
            <stop offset="100%" stop-color="#f59f00" />
          </radialGradient>
        </defs>
        <rect width="240" height="240" fill="url(#starGrad)" />
        <g stroke="rgba(255,255,255,0.45)" stroke-width="2">
          <line x1="120" y1="10" x2="120" y2="230" />
          <line x1="10" y1="120" x2="230" y2="120" />
          <line x1="40" y1="40" x2="200" y2="200" />
          <line x1="200" y1="40" x2="40" y2="200" />
        </g>
        <circle cx="120" cy="120" r="55" fill="rgba(255,255,255,0.25)" />
      </svg>

      <div class="card">
        <i class="codicon codicon-lightbulb-sparkle"></i>
        <h3>random</h3>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { mangaList } from "../data/manga";

const router = useRouter();
const isSpinning = ref(false);

const openRandomManga = () => {
  if (isSpinning.value || mangaList.length === 0) return;

  isSpinning.value = true;

  const randomIndex = Math.floor(Math.random() * mangaList.length);
  const randomManga = mangaList[randomIndex];

  setTimeout(() => {
    if (randomManga) {
      router.push(`/manga/${randomManga.id}`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    isSpinning.value = false;
  }, 700);
};
</script>

<style scoped>
.card-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1rem;
  margin: 0 auto;
}

.slide {
  position: relative;
  width: 240px;
  height: 240px;
  padding: 40px;
  box-sizing: border-box;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #1f2937;
  cursor: pointer;
  user-select: none;
  will-change: transform;

  clip-path: polygon(
    50% 0%,
    61% 35%,
    98% 35%,
    68% 57%,
    79% 91%,
    50% 70%,
    21% 91%,
    32% 57%,
    2% 35%,
    39% 35%
  );

  transition:
    transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
    filter 0.3s ease;
}

.star-cover {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}

.slide:hover {
  transform: translateY(-4px) scale(1.05);
  filter: brightness(1.08);
}

.slide.spinning {
  transition: none;
  animation: star-spin 0.7s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}

@keyframes star-spin {
  0% {
    transform: translateY(-4px) scale(1.05) rotate(0deg);
  }
  50% {
    transform: translateY(-6px) scale(1.12) rotate(180deg);
  }
  100% {
    transform: translateY(0) scale(1) rotate(360deg);
  }
}

.card {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  margin-top: 10px;
}

.card i {
  font-size: 32px;
  margin-bottom: 6px;
}

.card h3 {
  font-size: 1.1rem;
  margin: 0;
}
</style>
