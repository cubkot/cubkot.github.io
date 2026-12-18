<template>
  <div class="catalog-page">
    <h1 class="page-title">Каталог</h1>

    <div class="filters-bar">
      <button type="button" class="filter-pill sort-btn" @click="toggleSort">
        <span>{{ sortLabel }}</span>
        <i class="codicon codicon-arrow-swap"></i>
      </button>

      <button
        type="button"
        class="filter-pill extra-btn"
        :class="{ active: showExtraFilters }"
        @click="showExtraFilters = !showExtraFilters"
      >
        <i class="codicon codicon-filter"></i>
        <span>Фильтры</span>
        <span v-if="activeFiltersCount > 0" class="filter-count">
          {{ activeFiltersCount }}
        </span>
      </button>
    </div>

    <Transition name="accordion">
      <div v-if="showExtraFilters" class="accordion-wrapper">
        <div class="accordion-inner">
          <div class="extra-filters-panel">
            <div class="filter-group">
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

            <div class="filter-group">
              <span class="group-title">Год:</span>
              <div class="tags-pills">
                <button
                  type="button"
                  class="tag-pill"
                  :class="{ active: selectedYears.length === 0 }"
                  @click="selectedYears = []"
                >
                  Все
                </button>
                <button
                  v-for="y in availableYears"
                  :key="y"
                  type="button"
                  class="tag-pill"
                  :class="{ active: selectedYears.includes(y) }"
                  @click="toggleYear(y)"
                >
                  {{ y }}
                </button>
              </div>
            </div>

            <div class="filter-group">
              <span class="group-title">Теги:</span>
              <div class="tags-pills">
                <button
                  type="button"
                  class="tag-pill"
                  :class="{ active: selectedTags.length === 0 }"
                  @click="selectedTags = []"
                >
                  Все
                </button>
                <button
                  v-for="tag in availableTags"
                  :key="tag"
                  type="button"
                  class="tag-pill"
                  :class="{ active: selectedTags.includes(tag) }"
                  @click="toggleTag(tag)"
                >
                  {{ tag.replace("#", "") }}
                </button>
              </div>
            </div>

            <div class="filter-bottom-row">
              <label class="extra-label">
                Минимум глав: <strong>{{ minChapters }}</strong>
                <input
                  v-model.number="minChapters"
                  type="range"
                  min="0"
                  max="20"
                  step="1"
                />
              </label>

              <button type="button" class="reset-btn" @click="resetFilters">
                Сбросить фильтры
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <div v-if="filteredCatalog.length" class="manga-grid">
      <div
        v-for="item in filteredCatalog"
        :key="item.id"
        class="manga-card"
        @click="openManga(item.id)"
      >
        <div class="card-cover">
          <img
            v-if="item.cover"
            :src="item.cover"
            :alt="item.title"
            class="cover-img"
          />
          <i v-else class="codicon codicon-notebook"></i>
          <span class="chapters-badge">{{ item.chapters.length }} гл.</span>
        </div>

        <div class="card-info">
          <span class="card-meta">{{ item.type }} {{ item.year }}</span>
          <h3 class="card-title">{{ item.title }}</h3>
        </div>
      </div>
    </div>

    <div v-else class="empty-state">
      По выбранным фильтрам ничего не найдено
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { mangaList } from "../data/manga";
import { useSearchStore } from "../stores/searchStore";

const route = useRoute();
const router = useRouter();
const searchStore = useSearchStore();

const sortBy = ref<"popular" | "chapters" | "year" | "title">("popular");
const selectedTypes = ref<string[]>([]);
const selectedYears = ref<number[]>([]);
const selectedTags = ref<string[]>([]);
const showExtraFilters = ref(false);
const minChapters = ref(0);

const activeFiltersCount = computed(() => {
  return (
    selectedTypes.value.length +
    selectedYears.value.length +
    selectedTags.value.length +
    (minChapters.value > 0 ? 1 : 0)
  );
});

const syncFiltersFromRoute = () => {
  const queryType = route.query.type;
  const queryYear = route.query.year;
  const queryTag = route.query.tag;

  selectedTypes.value =
    typeof queryType === "string" && queryType ? [queryType] : [];

  selectedYears.value =
    typeof queryYear === "string" && !Number.isNaN(Number(queryYear))
      ? [Number(queryYear)]
      : [];

  selectedTags.value =
    typeof queryTag === "string" && queryTag ? [queryTag] : [];
};

syncFiltersFromRoute();
watch(() => route.query, syncFiltersFromRoute);

const availableTypes = computed(() => {
  return Array.from(new Set(mangaList.map((m) => m.type)));
});

const availableYears = computed(() => {
  return Array.from(new Set(mangaList.map((m) => m.year))).sort(
    (a, b) => b - a,
  );
});

const availableTags = computed(() => {
  const set = new Set<string>();
  mangaList.forEach((m) => m.tags.forEach((t) => set.add(t)));
  return Array.from(set);
});

const sortLabel = computed(() => {
  if (sortBy.value === "chapters") return "По количеству глав";
  if (sortBy.value === "year") return "По году выпуска";
  if (sortBy.value === "title") return "По алфавиту";
  return "По популярности";
});

const toggleSort = () => {
  if (sortBy.value === "popular") sortBy.value = "chapters";
  else if (sortBy.value === "chapters") sortBy.value = "year";
  else if (sortBy.value === "year") sortBy.value = "title";
  else sortBy.value = "popular";
};

const toggleType = (type: string) => {
  const idx = selectedTypes.value.indexOf(type);
  if (idx === -1) selectedTypes.value.push(type);
  else selectedTypes.value.splice(idx, 1);
};

const toggleYear = (year: number) => {
  const idx = selectedYears.value.indexOf(year);
  if (idx === -1) selectedYears.value.push(year);
  else selectedYears.value.splice(idx, 1);
};

const toggleTag = (tag: string) => {
  const idx = selectedTags.value.indexOf(tag);
  if (idx === -1) selectedTags.value.push(tag);
  else selectedTags.value.splice(idx, 1);
};

const resetFilters = () => {
  selectedTypes.value = [];
  selectedYears.value = [];
  selectedTags.value = [];
  minChapters.value = 0;
  sortBy.value = "popular";
  searchStore.clearSearch();
  router.replace({ path: "/catalog" });
};

const filteredCatalog = computed(() => {
  const q = searchStore.query.trim().toLowerCase();

  const list = mangaList.filter((item) => {
    const matchesSearch = !q || item.title.toLowerCase().includes(q);
    const matchesType =
      selectedTypes.value.length === 0 ||
      selectedTypes.value.includes(item.type);
    const matchesYear =
      selectedYears.value.length === 0 ||
      selectedYears.value.includes(item.year);
    const matchesTags =
      selectedTags.value.length === 0 ||
      selectedTags.value.some((tag) => item.tags.includes(tag));
    const matchesChapters = item.chapters.length >= minChapters.value;

    return (
      matchesSearch &&
      matchesType &&
      matchesYear &&
      matchesTags &&
      matchesChapters
    );
  });

  if (sortBy.value === "chapters") {
    return [...list].sort((a, b) => b.chapters.length - a.chapters.length);
  }
  if (sortBy.value === "year") {
    return [...list].sort((a, b) => b.year - a.year);
  }
  if (sortBy.value === "title") {
    return [...list].sort((a, b) => a.title.localeCompare(b.title));
  }
  return list;
});

const openManga = (id: number) => {
  router.push(`/manga/${id}`);
  window.scrollTo({ top: 0, behavior: "smooth" });
};
</script>

<style scoped>
.catalog-page {
  max-width: 1320px;
  margin: 0 auto;
  padding: 1.5rem 1rem 3rem;
  color: var(--text-color);
}

.page-title {
  text-align: center;
  font-size: 32px;
  margin: 0 0 2rem;
}

.filters-bar {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  margin-bottom: 1.5rem;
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
.extra-filters-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
  background-color: var(--input-bg);
  padding: 16px 20px;
  border-radius: 12px;
}
.filter-group {
  display: flex;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 10px;
}
.group-title {
  min-width: 45px;
  font-size: 14px;
  font-weight: 600;
  padding-top: 6px;
}
.tags-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  flex: 1;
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
.tag-pill:hover {
  background-color: rgba(128, 128, 128, 0.3);
}
.tag-pill.active {
  background-color: #3b82f6;
  color: #ffffff;
}
.filter-bottom-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  padding-top: 12px;
  border-top: 1px solid rgba(128, 128, 128, 0.2);
}
.extra-label {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
}
.reset-btn {
  background: transparent;
  border: 1px solid rgba(128, 128, 128, 0.4);
  color: var(--text-color);
  padding: 6px 14px;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.2s ease;
}
.reset-btn:hover {
  background-color: rgba(128, 128, 128, 0.15);
}
.manga-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 20px;
}
.manga-card {
  cursor: pointer;
  transition: transform 0.2s ease;
}
.manga-card:hover {
  transform: translateY(-5px);
}

.card-cover {
  position: relative;
  width: 100%;
  aspect-ratio: 3 / 4;
  background-color: var(--card-bg);
  color: var(--card-text);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  overflow: hidden;
}
.card-cover i {
  font-size: 48px;
}
.cover-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.chapters-badge {
  position: absolute;
  bottom: 8px;
  right: 8px;
  background-color: rgba(18, 18, 18, 0.8);
  color: #ffffff;
  font-size: 12px;
  padding: 3px 8px;
  border-radius: 6px;
}
.card-meta {
  display: block;
  font-size: 12px;
  opacity: 0.65;
  margin-bottom: 2px;
}
.card-title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.3;
}
.empty-state {
  text-align: center;
  padding: 3rem 1rem;
  opacity: 0.7;
  font-size: 18px;
}
@media (max-width: 1100px) {
  .manga-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}
@media (max-width: 768px) {
  .manga-grid {
    grid-template-columns: repeat(3, 1fr);
    gap: 14px;
  }
}
@media (max-width: 480px) {
  .manga-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
