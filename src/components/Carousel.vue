<template>
  <div class="card-container" :style="{ maxWidth: maxWidth }">
    <div class="section-header">
      <RouterLink v-if="titleLink" :to="titleLink" class="title-link">
        <h1>{{ title }}</h1>
        <i class="codicon codicon-chevron-right"></i>
      </RouterLink>
      <h1 v-else>{{ title }}</h1>
    </div>

    <div
      ref="wrapperRef"
      class="carousel-wrapper"
      @pointerdown="handlePointerDown"
    >
      <div
        ref="trackRef"
        class="carousel-track"
        :style="{
          transform: `translateX(${currentTranslate}px)`,
        }"
      >
        <div
          v-for="item in items"
          :key="item.id"
          class="slide"
          :class="{ 'has-cover': Boolean(item.cover) }"
          @click="openItem(item)"
        >
          <img
            v-if="item.cover"
            :src="item.cover"
            :alt="item.title"
            class="slide-cover"
            draggable="false"
          />
          <div v-else class="card">
            <i :class="['codicon', item.icon || 'codicon-notebook']"></i>
            <h3>{{ item.title }}</h3>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from "vue";
import { useRouter } from "vue-router";

interface CarouselItem {
  id: number | string;
  title: string;
  cover?: string;
  icon?: string;
  filterKey?: string;
}

const props = defineProps({
  title: { type: String, required: true },
  titleLink: { type: String, default: "" },
  items: { type: Array as () => CarouselItem[], required: true },
  maxWidth: { type: String, default: "1300px" },
  basePath: { type: String, default: "/manga" },
  filterKey: { type: String, default: "" },
});

const router = useRouter();

const wrapperRef = ref<HTMLElement | null>(null);
const trackRef = ref<HTMLElement | null>(null);

const isDragging = ref(false);
const hasDragged = ref(false);
const startX = ref(0);
const currentTranslate = ref(0);
const prevTranslate = ref(0);

const clampTranslate = (value: number) => {
  const wrapperWidth = wrapperRef.value?.clientWidth || 0;
  const trackWidth = trackRef.value?.scrollWidth || 0;
  const maxScroll = Math.min(0, wrapperWidth - trackWidth);
  return Math.max(maxScroll, Math.min(0, value));
};

const handlePointerDown = (e: PointerEvent) => {
  if (e.button !== 0 && e.pointerType === "mouse") return;

  isDragging.value = true;
  hasDragged.value = false;
  startX.value = e.clientX;
  prevTranslate.value = currentTranslate.value;

  window.addEventListener("pointermove", handlePointerMove);
  window.addEventListener("pointerup", handlePointerUp);
};

const handlePointerMove = (e: PointerEvent) => {
  if (!isDragging.value) return;

  const deltaX = e.clientX - startX.value;

  if (Math.abs(deltaX) > 5) {
    hasDragged.value = true;
  }

  currentTranslate.value = clampTranslate(prevTranslate.value + deltaX);
};

const handlePointerUp = () => {
  if (!isDragging.value) return;
  isDragging.value = false;

  window.removeEventListener("pointermove", handlePointerMove);
  window.removeEventListener("pointerup", handlePointerUp);
};

const openItem = (item: CarouselItem) => {
  if (hasDragged.value) return;

  const activeFilterKey = item.filterKey || props.filterKey;

  if (activeFilterKey) {
    router.push({
      path: props.basePath,
      query: { [activeFilterKey]: item.title },
    });
    return;
  }

  router.push(`${props.basePath}/${item.id}`);
};

const handleResize = () => {
  currentTranslate.value = clampTranslate(currentTranslate.value);
};

onMounted(() => {
  window.addEventListener("resize", handleResize);
});

onBeforeUnmount(() => {
  window.removeEventListener("pointermove", handlePointerMove);
  window.removeEventListener("pointerup", handlePointerUp);
  window.removeEventListener("resize", handleResize);
});
</script>

<style scoped>
.card-container {
  width: 100%;
  margin: 0 auto;
  padding: 1rem;
  box-sizing: border-box;
  border-radius: 8px;
}

.section-header {
  margin-bottom: 0.5rem;
}

.card-container h1 {
  color: var(--text-color);
  transition: color 0.3s ease;
  margin: 0;
}

.title-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  color: var(--text-color);
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.title-link:hover {
  opacity: 0.8;
  transform: translateX(4px);
}

.title-link i {
  font-size: 22px;
}

.carousel-wrapper {
  position: relative;
  width: 100%;
  overflow: hidden;
  cursor: grab;
  user-select: none;
  touch-action: pan-y;
}

.carousel-wrapper:active {
  cursor: grabbing;
}

.carousel-track {
  display: flex;
  width: max-content;
  height: 100%;
  padding: 22px 0;
}

.slide {
  min-width: 170px;
  height: 240px;
  padding: 15px;
  margin: 0 12px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background-color: var(--card-bg);
  color: var(--card-text);
  border-radius: 10px;
  cursor: pointer;
  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease,
    background-color 0.25s ease,
    color 0.25s ease;
}

.slide.has-cover {
  padding: 5px;
}

.slide-cover {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 6px;
  display: block;
}
.slide:hover {
  transform: translateY(-6px) scale(1.02);
  color: #1f2937;
}

.slide:nth-child(5n + 1):hover {
  background-color: #ff6b6b;
  box-shadow:
    0 0 12px rgba(255, 107, 107, 0.9),
    0 0 28px rgba(255, 107, 107, 0.65);
}

.slide:nth-child(5n + 2):hover {
  background-color: #ffd43b;
  box-shadow:
    0 0 12px rgba(255, 212, 59, 0.9),
    0 0 28px rgba(255, 212, 59, 0.65);
}

.slide:nth-child(5n + 3):hover {
  background-color: #51cf66;
  box-shadow:
    0 0 12px rgba(81, 207, 102, 0.9),
    0 0 28px rgba(81, 207, 102, 0.65);
}

.slide:nth-child(5n + 4):hover {
  background-color: #339af0;
  box-shadow:
    0 0 12px rgba(51, 154, 240, 0.9),
    0 0 28px rgba(51, 154, 240, 0.65);
}

.slide:nth-child(5n + 5):hover {
  background-color: #9775fa;
  box-shadow:
    0 0 12px rgba(151, 117, 250, 0.9),
    0 0 28px rgba(151, 117, 250, 0.65);
}

.card {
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
}

.card h3 {
  font-size: 1.3rem;
  margin: 0 0 6px;
}

@media (max-width: 768px) {
  .slide {
    min-width: 140px;
    height: 200px;
    margin: 0 6px;
  }
}
</style>
