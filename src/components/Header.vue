<template>
  <header class="navbar">
    <div class="logo" @click="goToHome">
      <i class="codicon codicon-vr"></i>
    </div>

    <div ref="searchContainerRef" class="search-bar">
      <div class="input-wrapper">
        <input
          v-model="searchStore.query"
          type="text"
          placeholder="Поиск..."
          class="search-input"
          @focus="isDropdownOpen = true"
          @input="isDropdownOpen = true"
        />
        <button
          v-if="searchStore.query"
          type="button"
          class="clear-btn"
          aria-label="Очистить поиск"
          @click="handleClear"
        >
          <i class="codicon codicon-close"></i>
        </button>

        <!-- Выпадающий список с результатами (страницы + манга) -->
        <div
          v-if="isDropdownOpen && searchStore.query.trim()"
          class="search-dropdown"
        >
          <template v-if="pageResults.length || mangaResults.length">
            <!-- Найденные разделы/страницы сайта -->
            <div
              v-for="page in pageResults"
              :key="page.path"
              class="search-result-item"
              @click="selectPage(page.path)"
            >
              <div class="result-icon page-icon">
                <i :class="['codicon', page.icon]"></i>
              </div>
              <div class="result-info">
                <span class="result-title">{{ page.title }}</span>
                <span class="result-meta">Раздел сайта</span>
              </div>
            </div>

            <!-- Найденная манга -->
            <div
              v-for="item in mangaResults"
              :key="item.id"
              class="search-result-item"
              @click="selectManga(item.id)"
            >
              <div class="result-icon">
                <i class="codicon codicon-notebook"></i>
              </div>
              <div class="result-info">
                <span class="result-title">{{ item.title }}</span>
                <span class="result-meta">
                  {{ item.type }} · {{ item.year }} ·
                  {{ item.chapters.length }} гл.
                </span>
              </div>
            </div>

            <RouterLink
              v-if="mangaResults.length"
              to="/catalog"
              class="all-results-link"
              @click="isDropdownOpen = false"
            >
              Показать все в каталоге →
            </RouterLink>
          </template>

          <div v-else class="no-results">Ничего не найдено</div>
        </div>
      </div>

      <button
        type="button"
        class="dark-mode-btn"
        aria-label="Переключить тему"
        @click="toggleDarkMode"
      >
        <i class="codicon codicon-terminal-linux"></i>
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import { useRouter } from "vue-router";
import { useSearchStore } from "../stores/searchStore";
import { mangaList } from "../data/manga";

const router = useRouter();
const searchStore = useSearchStore();

const searchContainerRef = ref<HTMLElement | null>(null);
const isDropdownOpen = ref(false);

const savedTheme = localStorage.getItem("darkMode");
const isDarkMode = ref(savedTheme === null ? true : savedTheme === "true");

// Список страниц сайта с ключевыми словами для поиска
// Список страниц сайта с ключевыми словами для поиска
const sitePages = [
  {
    title: "Главная",
    path: "/",
    icon: "codicon-home",
    keywords: ["главная", "home", "елка", "старт"],
  },
  {
    title: "Каталог",
    path: "/catalog",
    icon: "codicon-book",
    keywords: ["каталог", "catalog", "список", "все", "фильтры"],
  },
  {
    title: "Новые главы",
    path: "/new-chapters",
    icon: "codicon-bell",
    keywords: [
      "новые главы",
      "обновления",
      "последние",
      "главы",
      "new",
      "updates",
    ],
  },
  {
    title: "О нас",
    path: "/about-us",
    icon: "codicon-person",
    keywords: ["о нас", "about", "about us", "инфо", "контакты", "портал"],
  },
];

// Поиск по разделам сайта
const pageResults = computed(() => {
  const q = searchStore.query.trim().toLowerCase();
  if (!q) return [];

  return sitePages.filter(
    (page) =>
      page.title.toLowerCase().includes(q) ||
      page.keywords.some((kw) => kw.includes(q)),
  );
});

// Поиск по манге (до 5 штук)
const mangaResults = computed(() => {
  const q = searchStore.query.trim().toLowerCase();
  if (!q) return [];

  return mangaList
    .filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q)),
    )
    .slice(0, 5);
});

const selectPage = (path: string) => {
  isDropdownOpen.value = false;
  searchStore.clearSearch();
  router.push(path);
  window.scrollTo({ top: 0, behavior: "smooth" });
};

const selectManga = (id: number) => {
  isDropdownOpen.value = false;
  router.push(`/manga/${id}`);
  window.scrollTo({ top: 0, behavior: "smooth" });
};

const handleClear = () => {
  searchStore.clearSearch();
  isDropdownOpen.value = false;
};

const handleClickOutside = (e: MouseEvent) => {
  if (
    searchContainerRef.value &&
    !searchContainerRef.value.contains(e.target as Node)
  ) {
    isDropdownOpen.value = false;
  }
};

const goToHome = () => {
  searchStore.clearSearch();
  isDropdownOpen.value = false;
  router.push("/");
};

const applyTheme = (dark: boolean) => {
  document.documentElement.classList.toggle("light-theme", !dark);
};

const toggleDarkMode = () => {
  isDarkMode.value = !isDarkMode.value;
  localStorage.setItem("darkMode", String(isDarkMode.value));
  applyTheme(isDarkMode.value);
};

onMounted(() => {
  applyTheme(isDarkMode.value);
  window.addEventListener("click", handleClickOutside);
});

onBeforeUnmount(() => {
  window.removeEventListener("click", handleClickOutside);
});
</script>

<style scoped>
.navbar {
  display: flex;
  align-items: center;
  padding: 12px 24px;
  height: 60px;
  position: sticky;
  top: 0;
  z-index: 100;
}

.logo {
  height: 48px;
  width: 48px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-right: 20px;
  cursor: pointer;
  transition: transform 1s ease;
}

.logo i {
  font-size: 24px;
  color: var(--text-color);
}

.logo:hover {
  transform: translate(-10px, -5px) rotate(-8deg);
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-left: auto;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.search-input {
  width: 240px;
  background-color: var(--input-bg);
  color: var(--input-text);
  border-radius: 16px;
  padding: 10px 34px 10px 18px;
  border: none;
  outline: none;
  transition:
    background-color 0.2s ease,
    color 0.2s ease,
    width 0.25s ease;
}

.search-input:focus {
  width: 290px;
}

.clear-btn {
  position: absolute;
  right: 10px;
  background: none;
  border: none;
  padding: 2px;
  color: var(--input-text);
  opacity: 0.6;
  cursor: pointer;
  display: flex;
  align-items: center;
  transition: opacity 0.2s ease;
}

.clear-btn:hover {
  opacity: 1;
}

.search-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 320px;
  background-color: var(--input-bg);
  color: var(--text-color);
  border-radius: 12px;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.35);
  overflow: hidden;
  z-index: 200;
  border: 1px solid rgba(128, 128, 128, 0.2);
}

.search-result-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.search-result-item:hover {
  background-color: rgba(59, 130, 246, 0.18);
}

.result-icon {
  width: 36px;
  height: 46px;
  border-radius: 6px;
  background-color: var(--card-bg);
  color: var(--card-text);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

/* Выделяем иконки разделов сайта синим акцентом */
.result-icon.page-icon {
  background-color: rgba(59, 130, 246, 0.15);
  color: #3b82f6;
}

.result-icon i {
  font-size: 18px;
}

.result-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.result-title {
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.result-meta {
  font-size: 12px;
  opacity: 0.65;
  margin-top: 2px;
}

.all-results-link {
  display: block;
  text-align: center;
  padding: 10px;
  font-size: 13px;
  font-weight: 600;
  color: #3b82f6;
  text-decoration: none;
  border-top: 1px solid rgba(128, 128, 128, 0.2);
  transition: background-color 0.15s ease;
}

.all-results-link:hover {
  background-color: rgba(59, 130, 246, 0.1);
}

.no-results {
  padding: 16px;
  text-align: center;
  font-size: 14px;
  opacity: 0.65;
}

.dark-mode-btn {
  background: none;
  border: none;
  padding: 0;
  color: var(--text-color);
  font-size: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  transition:
    transform 0.6s ease,
    color 0.3s ease;
}

.dark-mode-btn:hover {
  transform: translate(10px, -5px) rotate(8deg);
}

@media (max-width: 768px) {
  .navbar {
    padding: 10px 15px;
  }

  .search-input {
    width: 170px;
  }

  .search-input:focus {
    width: 200px;
  }

  .search-dropdown {
    width: 270px;
  }
}
</style>
