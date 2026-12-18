<template>
  <div class="updates-page">
    <!-- Шапка страницы: заголовок слева + кнопка "Фильтры" справа -->
    <div class="page-header">
      <h1 class="page-title">Последние обновления</h1>

      <button
        type="button"
        class="filter-pill"
        :class="{ active: showFilters }"
        @click="showFilters = !showFilters"
      >
        <i class="codicon codicon-filter"></i>
        <span>Фильтры</span>
        <span v-if="selectedTypes.length > 0" class="filter-count">
          {{ selectedTypes.length }}
        </span>
      </button>
    </div>

    <!-- Выпадающая панель фильтров по типу произведения -->
    <Transition name="accordion">
      <div v-if="showFilters" class="accordion-wrapper">
        <div class="accordion-inner">
          <div class="filters-panel">
            <span class="group-title">Тип:</span>
            <div class="tags-pills">
              <button
                type="button"
                class="tag-pill"
                :class="{ active: selectedTypes.length === 0 }"
                @click="selectedTypes = []"
              >
                Все
              </button>
              <button
                v-for="t in availableTypes"
                :key="t"
                type="button"
                class="tag-pill"
                :class="{ active: selectedTypes.includes(t) }"
                @click="toggleType(t)"
              >
                {{ t }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Список карточек последних глав по макету (без времени справа) -->
    <div v-if="updatesList.length" class="updates-list">
      <div
        v-for="item in updatesList"
        :key="`${item.manga.id}-${item.chapter.id}`"
        class="update-card"
        @click="openChapter(item.manga.id, item.chapter.id)"
      >
        <!-- Вертикальная обложка слева -->
        <div class="card-cover">
          <img
            v-if="item.manga.cover"
            :src="item.manga.cover"
            :alt="item.manga.title"
          />
          <i v-else class="codicon codicon-notebook"></i>
        </div>

        <!-- Название манги и номер главы -->
        <div class="card-info">
          <h2 class="manga-title" @click.stop="openManga(item.manga.id)">
            {{ item.manga.title }}
          </h2>
          <p class="chapter-subtitle">
            Том 1 Глава {{ item.chapter.number }}
            <template v-if="item.chapter.title">
              — {{ item.chapter.title }}
            </template>
          </p>
        </div>
      </div>
    </div>

    <div v-else class="empty-state">
      По выбранным фильтрам обновлений не найдено
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import { mangaList } from "../data/manga";
import { useSearchStore } from "../stores/searchStore";

const router = useRouter();
const searchStore = useSearchStore();

const showFilters = ref(false);
const selectedTypes = ref<string[]>([]);

const availableTypes = computed(() => {
  return Array.from(new Set(mangaList.map((m) => m.type)));
});

const toggleType = (type: string) => {
  const idx = selectedTypes.value.indexOf(type);
  if (idx === -1) selectedTypes.value.push(type);
  else selectedTypes.value.splice(idx, 1);
};

// Собираем последние главы для каждой манги и сортируем от самых свежих (по номеру главы)
const updatesList = computed(() => {
  const q = searchStore.query.trim().toLowerCase();

  return mangaList
    .filter((manga) => {
      const matchesSearch = !q || manga.title.toLowerCase().includes(q);
      const matchesType =
        selectedTypes.value.length === 0 ||
        selectedTypes.value.includes(manga.type);
      return matchesSearch && matchesType && manga.chapters.length > 0;
    })
    .map((manga) => {
      const latestChapter = manga.chapters[manga.chapters.length - 1]!;
      return {
        manga,
        chapter: latestChapter,
      };
    })
    .sort((a, b) => b.chapter.number - a.chapter.number);
});

const openChapter = (mangaId: number, chapterId: number) => {
  router.push(`/manga/${mangaId}/chapter/${chapterId}`);
  window.scrollTo({ top: 0, behavior: "smooth" });
};

const openManga = (mangaId: number) => {
  router.push(`/manga/${mangaId}`);
  window.scrollTo({ top: 0, behavior: "smooth" });
};
</script>

<style scoped>
.updates-page {
  max-width: 1100px;
  margin: 20px auto 3rem;
  padding: 1rem;
  color: var(--text-color);
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 1.5rem;
}

.page-title {
  font-size: 28px;
  margin: 0;
}

.filter-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background-color: var(--input-bg);
  color: var(--text-color);
  border: none;
  border-radius: 10px;
  padding: 10px 16px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition:
    background-color 0.2s ease,
    color 0.2s ease,
    transform 0.15s ease;
}

.filter-pill:hover {
  transform: translateY(-2px);
}

.filter-pill.active {
  background-color: #3b82f6;
  color: #ffffff;
}

.filter-count {
  background-color: rgba(255, 255, 255, 0.25);
  padding: 1px 7px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 700;
}

/* Плавная панель фильтров */
.accordion-wrapper {
  display: grid;
  grid-template-rows: 1fr;
  margin-bottom: 1.5rem;
}

.accordion-inner {
  overflow: hidden;
}

.accordion-enter-active,
.accordion-leave-active {
  transition:
    grid-template-rows 0.35s cubic-bezier(0.25, 0.8, 0.25, 1),
    opacity 0.3s ease,
    margin-bottom 0.35s ease;
}

.accordion-enter-from,
.accordion-leave-to {
  grid-template-rows: 0fr;
  opacity: 0;
  margin-bottom: 0;
}

.filters-panel {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  background-color: var(--input-bg);
  padding: 14px 18px;
  border-radius: 12px;
}

.group-title {
  font-size: 14px;
  font-weight: 600;
}

.tags-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-pill {
  background-color: rgba(128, 128, 128, 0.18);
  color: var(--text-color);
  border: none;
  border-radius: 8px;
  padding: 6px 12px;
  font-size: 13px;
  cursor: pointer;
  transition:
    background-color 0.2s ease,
    color 0.2s ease;
}

.tag-pill.active {
  background-color: #3b82f6;
  color: #ffffff;
}

/* Вертикальный список широких карточек по макету */
.updates-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.update-card {
  display: flex;
  align-items: center;
  gap: 18px;
  background-color: var(--input-bg);
  color: var(--text-color);
  padding: 14px 18px;
  border-radius: 12px;
  cursor: pointer;
  transition:
    transform 0.2s ease,
    background-color 0.2s ease;
}

.update-card:hover {
  transform: translateY(-2px);
  background-color: rgba(59, 130, 246, 0.14);
}

.card-cover {
  width: 68px;
  height: 92px;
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
  display: block;
}

.card-cover i {
  font-size: 28px;
}

.card-info {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.manga-title {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  line-height: 1.3;
  transition: color 0.2s ease;
}

.manga-title:hover {
  color: #3b82f6;
}

.chapter-subtitle {
  margin: 0;
  font-size: 14px;
  opacity: 0.7;
}

.empty-state {
  text-align: center;
  padding: 3rem 1rem;
  opacity: 0.7;
  font-size: 18px;
}
</style>
