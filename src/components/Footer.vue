<template>
  <div class="card-container">
    <div class="slide" @click="openAbout">
      <svg class="bark-cover" viewBox="0 0 170 240" xmlns="http://w3.org">
        <defs>
          <linearGradient id="woodGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#3e2723" />
            <stop offset="35%" stop-color="#6d4c41" />
            <stop offset="70%" stop-color="#5d4037" />
            <stop offset="100%" stop-color="#3e2723" />
          </linearGradient>
        </defs>
        <rect width="170" height="240" fill="url(#woodGrad)" />
        <g
          fill="none"
          stroke="#2d1b15"
          stroke-width="3"
          stroke-linecap="round"
          opacity="0.65"
        >
          <path d="M 22 0 Q 30 60 18 120 T 25 240" />
          <path d="M 52 0 Q 42 50 56 110 T 48 240" />
          <path d="M 118 0 Q 128 70 112 140 T 122 240" />
          <path d="M 148 0 Q 138 60 150 130 T 144 240" />
        </g>
        <g
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          stroke-width="2"
          stroke-linecap="round"
        >
          <path d="M 36 10 Q 44 70 32 130 T 38 230" />
          <path d="M 132 15 Q 140 80 126 150 T 135 235" />
        </g>
        <ellipse
          cx="85"
          cy="175"
          rx="14"
          ry="22"
          fill="#3e2723"
          stroke="#2d1b15"
          stroke-width="2.5"
        />
        <ellipse cx="85" cy="175" rx="7" ry="11" fill="#4e342e" />
      </svg>

      <div class="card">
        <i class="codicon codicon-person"></i>
        <h3>about us</h3>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";

const router = useRouter();

const openAbout = () => {
  router.push("/about-us");
  window.scrollTo({ top: 0, behavior: "smooth" });
};
</script>

<style scoped>
.card-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1rem;
  margin: 10px auto 0;
}

.slide {
  position: relative;
  overflow: hidden;
  width: 170px;
  height: 240px;
  padding: 15px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #ffffff;
  border-radius: 10px;
  cursor: pointer;
  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease;
}

.bark-cover {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}

.slide:hover {
  transform: translateY(-6px);
  box-shadow:
    0 0 14px rgba(121, 85, 72, 0.85),
    0 0 28px rgba(93, 64, 55, 0.6);
}

.card {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  width: 100%;
  text-align: center;
}

.card i {
  font-size: 40px;
  margin-bottom: 10px;
  text-shadow: 0 2px 6px rgba(0, 0, 0, 0.75);
}

.card h3 {
  font-size: 1.3rem;
  margin-bottom: 8px;
  text-shadow: 0 2px 6px rgba(0, 0, 0, 0.75);
}
</style>
