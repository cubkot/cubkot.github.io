<template>
  <div v-if="manga" class="detail-page">
    <!-- Размытый задний фон -->
    <div class="page-backdrop">
      <img v-if="manga.cover" :src="manga.cover" alt="" class="backdrop-img" />
      <div v-else class="backdrop-placeholder">
        <i class="codicon codicon-notebook"></i>
      </div>
    </div>

    <div class="page-layout">
      <!-- 1. Левая колонка: Обложка и кнопка -->
      <div class="left-column">
        <div class="main-image">
          <img v-if="manga.cover" :src="manga.cover" :alt="manga.title" />
          <i v-else class="codicon codicon-notebook"></i>
        </div>

        <button type="button" class="btn-primary" @click="startReading">
          Читать
        </button>
      </div>

      <!-- 2. Центральная колонка: Заголовок, вкладки, описание и автор -->
      <div class="center-column">
        <div class="meta-top">
          <RouterLink
            :to="{ path: '/catalog', query: { type: manga.type } }"
            class="meta-link"
          >
            {{ manga.type }} ↗
          </RouterLink>
          <span class="meta-dot">·</span>
          <RouterLink
            :to="{ path: '/catalog', query: { year: manga.year } }"
            class="meta-link"
          >
            {{ manga.year }} ↗
          </RouterLink>
        </div>

        <h1 class="title">{{ manga.title }}</h1>

        <!-- Переключатель вкладок "Главная" / "Главы (N)" -->
        <div class="tabs-bar">
          <button
            type="button"
            class="tab-btn"
            :class="{ active: activeTab === 'main' }"
            @click="activeTab = 'main'"
          >
            Главная
          </button>
          <button
            type="button"
            class="tab-btn"
            :class="{ active: activeTab === 'chapters' }"
            @click="activeTab = 'chapters'"
          >
            Главы ({{ manga.chapters.length }})
          </button>
        </div>

        <!-- Содержимое вкладки "Главная" -->
        <div v-if="activeTab === 'main'" class="tab-content">
          <div class="info-box">
            <p class="text">{{ manga.description }}</p>
            <div class="tags">
              <span v-for="tag in manga.tags" :key="tag" class="tag">
                {{ tag }}
              </span>
            </div>
          </div>

          <div class="details-table">
            <div class="detail-row">
              <span class="detail-label">Автор / Паблишер</span>
              <span class="detail-value badge-pill">
                <i class="codicon codicon-person"></i>
                {{ manga.author }}
              </span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Выпуск</span>
              <span class="detail-value">Продолжается ↗</span>
            </div>
          </div>
        </div>

        <!-- Содержимое вкладки "Главы" -->
        <div v-else class="tab-content">
          <div class="chapters-list">
            <div
              v-for="chapter in manga.chapters"
              :key="chapter.id"
              class="chapter-item"
              @click="openChapter(chapter.id)"
            >
              <span>
                Глава {{ chapter.number }}
                <template v-if="chapter.title"> — {{ chapter.title }}</template>
              </span>
              <i class="codicon codicon-chevron-right"></i>
            </div>
          </div>
        </div>
      </div>

      <!-- 3. Правая колонка: Раздел "Похожие" -->
      <aside class="similar-section">
        <h2 class="section-title">Похожие</h2>
        <div class="cards-container">
          <div
            v-for="{ item: sim, reason } in similarManga"
            :key="sim.id"
            class="card"
            @click="openSimilar(sim.id)"
          >
            <div class="card-cover">
              <img v-if="sim.cover" :src="sim.cover" :alt="sim.title" />
              <i v-else class="codicon codicon-notebook"></i>
            </div>

            <div class="card-content">
              <h3 class="card-title">{{ sim.title }}</h3>
              <p class="card-text">{{ reason }}</p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </div>

  <div v-else class="not-found-manga">
    <h2>Манга не найдена</h2>
    <RouterLink to="/catalog" class="btn-primary"
      >Вернуться в каталог</RouterLink
    >
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { mangaList } from "../data/manga";

const route = useRoute();
const router = useRouter();

const activeTab = ref<"main" | "chapters">("main");
const mangaId = computed(() => Number(route.params.id));

const manga = computed(() => {
  return mangaList.find((item) => item.id === mangaId.value);
});

watch(mangaId, () => {
  activeTab.value = "main";
});

const similarManga = computed(() => {
  const current = manga.value;
  if (!current) return [];

  return mangaList
    .filter((item) => item.id !== current.id)
    .map((item) => {
      const matchedTags = item.tags.filter((tag) => current.tags.includes(tag));
      const sameType = item.type === current.type;
      const score = matchedTags.length + (sameType ? 0.5 : 0);

      let reason = "";
      if (matchedTags.length > 0) {
        reason = `Похож по тегам: ${matchedTags.slice(0, 2).join(", ")}`;
      } else if (sameType) {
        reason = `Похож по формату: ${item.type}`;
      }

      return {
        item,
        score,
        reason,
      };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 7);
});

const openSimilar = (id: number) => {
  router.push(`/manga/${id}`);
  window.scrollTo({ top: 0, behavior: "smooth" });
};

const openChapter = (chapterId: number) => {
  if (!manga.value) return;
  router.push(`/manga/${manga.value.id}/chapter/${chapterId}`);
  window.scrollTo({ top: 0, behavior: "smooth" });
};

const startReading = () => {
  const firstChapter = manga.value?.chapters[0];
  if (firstChapter) {
    openChapter(firstChapter.id);
  }
};
</script>

<style scoped>
.detail-page {
  background-color: transparent;
  color: var(--text-color);
  padding: 2rem 1rem;
  max-width: 1320px;
  margin: 20px auto 0;
}

.page-backdrop {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 460px;
  overflow: hidden;
  pointer-events: none;
  z-index: 0;
  mask-image: linear-gradient(
    to bottom,
    rgba(0, 0, 0, 0.45) 0%,
    transparent 100%
  );
  -webkit-mask-image: linear-gradient(
    to bottom,
    rgba(0, 0, 0, 0.45) 0%,
    transparent 100%
  );
}

.backdrop-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scale(1.2);
  filter: blur(45px) saturate(1.4);
}

.backdrop-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(
    circle at 30% 30%,
    rgba(255, 255, 255, 0.35),
    rgba(59, 130, 246, 0.25) 50%,
    transparent 80%
  );
  transform: scale(1.3);
  filter: blur(40px);
}

.backdrop-placeholder i {
  font-size: 320px;
  color: rgba(255, 255, 255, 0.5);
}

.page-layout {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: flex-start;
  gap: 2.5rem;
}

/* 1. Левая колонка */
.left-column {
  width: 260px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.main-image {
  width: 100%;
  height: 360px;
  background-color: var(--card-bg);
  color: var(--card-text);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  margin-bottom: 4px;
  overflow: hidden;
}

.main-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.main-image i {
  font-size: 72px;
}

.btn-primary {
  width: 100%;
  padding: 12px;
  border-radius: 20px;
  border: none;
  background-color: #3b82f6;
  color: white;
  font-size: 16px;
  font-weight: 600;
  text-align: center;
  text-decoration: none;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.btn-primary:hover {
  background-color: #2563eb;
}

/* 2. Центральная колонка */
.center-column {
  flex: 1;
  min-width: 0;
}

.meta-top {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  margin-bottom: 6px;
}

.meta-link {
  color: var(--text-color);
  text-decoration: none;
  opacity: 0.65;
  transition:
    opacity 0.2s ease,
    color 0.2s ease;
}

.meta-link:hover {
  opacity: 1;
  color: #3b82f6;
}

.meta-dot {
  opacity: 0.45;
}

.title {
  font-size: 30px;
  margin: 0 0 1.2rem;
  line-height: 1.2;
}

.tabs-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 1.5rem;
}

.tab-btn {
  padding: 8px 18px;
  border-radius: 20px;
  border: none;
  background-color: transparent;
  color: var(--text-color);
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  opacity: 0.75;
  transition:
    background-color 0.2s ease,
    opacity 0.2s ease;
}

.tab-btn:hover {
  opacity: 1;
  background-color: var(--input-bg);
}

.tab-btn.active {
  background-color: #3b82f6;
  color: white;
  opacity: 1;
}

.info-box {
  background-color: var(--input-bg);
  padding: 1.25rem;
  border-radius: 12px;
  margin-bottom: 1.5rem;
}

.text {
  font-size: 16px;
  line-height: 1.55;
  margin: 0 0 1.2rem;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.tag {
  background-color: rgba(128, 128, 128, 0.18);
  color: var(--text-color);
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 14px;
}

.details-table {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.detail-row {
  display: flex;
  align-items: center;
  gap: 16px;
}

.detail-label {
  width: 160px;
  flex-shrink: 0;
  font-size: 15px;
  opacity: 0.65;
}

.detail-value {
  font-size: 15px;
  font-weight: 500;
}

.badge-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background-color: var(--input-bg);
  padding: 6px 14px;
  border-radius: 20px;
}
.chapters-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.chapter-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: var(--input-bg);
  padding: 12px 16px;
  border-radius: 10px;
  font-size: 15px;
  cursor: pointer;
  transition: transform 0.15s ease;
}
.chapter-item:hover {
  transform: translateX(4px);
}
/* 3. Правая колонка "Похожие" */
.similar-section {
  width: 340px;
  flex-shrink: 0;
}
.section-title {
  font-size: 20px;
  margin: 0 0 1.2rem;
}
.cards-container {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}
.card {
  display: flex;
  align-items: center;
  gap: 16px;
  background-color: var(--input-bg);
  color: var(--text-color);
  border-radius: 14px;
  padding: 12px;
  min-height: 128px;
  width: 100%;
  box-sizing: border-box;
  cursor: pointer;
  transition:
    transform 0.2s ease,
    background-color 0.2s ease;
}
.card:hover {
  transform: translateX(-4px);
}
.card-cover {
  width: 78px;
  height: 106px;
  flex-shrink: 0;
  border-radius: 8px;
  background-color: var(--card-bg);
  color: var(--card-text);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.card-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.card-cover i {
  font-size: 30px;
}
.card-content {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
  gap: 8px;
}
.card-title {
  font-size: 16px;
  font-weight: 700;
  line-height: 1.3;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.card-text {
  font-size: 13px;
  opacity: 0.7;
  margin: 0;
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.not-found-manga {
  max-width: 400px;
  margin: 4rem auto;
  text-align: center;
  color: var(--text-color);
  display: flex;
  flex-direction: column;
  gap: 16px;
}
@media (max-width: 1050px) {
  .page-layout {
    flex-wrap: wrap;
  }
  .similar-section {
    width: 100%;
  }
}
@media (max-width: 700px) {
  .page-layout {
    flex-direction: column;
  }
  .left-column {
    width: 100%;
    max-width: 300px;
    margin: 0 auto;
  }
}
</style>
