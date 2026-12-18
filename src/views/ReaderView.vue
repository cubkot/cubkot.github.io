<template>
  <div v-if="manga && currentChapter" class="reader-page">
    <!-- Панель управления читалкой -->
    <div class="reader-toolbar">
      <button type="button" class="nav-btn" @click="goToManga">
        <i class="codicon codicon-arrow-left"></i>
        <span>{{ manga.title }}</span>
      </button>

      <div class="chapter-controls">
        <button
          type="button"
          class="nav-btn"
          :disabled="!prevChapter"
          @click="openChapter(prevChapter!.id)"
        >
          <i class="codicon codicon-chevron-left"></i>
        </button>

        <span class="current-chapter">
          Глава {{ currentChapter.number }}
          <template v-if="currentChapter.title">
            — {{ currentChapter.title }}
          </template>
          <span class="page-indicator">
            (стр. {{ activePage }}/{{ totalPages }})
          </span>
        </span>

        <button
          type="button"
          class="nav-btn"
          :disabled="!nextChapter"
          @click="openChapter(nextChapter!.id)"
        >
          <i class="codicon codicon-chevron-right"></i>
        </button>
      </div>
    </div>

    <!-- Вертикальная лента страниц -->
    <div class="pages-stream">
      <!-- Если у главы есть массив реальных картинок -->
      <template v-if="currentChapter.pages && currentChapter.pages.length">
        <div
          v-for="(imgUrl, index) in currentChapter.pages"
          :id="`page-${index + 1}`"
          :key="index"
          ref="pageRefs"
          :data-page="index + 1"
          class="page-wrapper"
        >
          <div v-if="!loadedPages[index]" class="skeleton-page">
            <div class="skeleton-shimmer"></div>
            <span class="page-number"
              >Загрузка страницы {{ index + 1 }}...</span
            >
          </div>

          <img
            :src="imgUrl"
            :alt="`Страница ${index + 1}`"
            class="manga-page-img"
            :class="{ 'is-loaded': loadedPages[index] }"
            loading="lazy"
            @load="onImageLoad(index)"
          />
        </div>
      </template>

      <!-- Если картинок пока нет — показываем скелеты -->
      <template v-else>
        <div
          v-for="page in currentChapter.pagesCount"
          :id="`page-${page}`"
          :key="page"
          ref="pageRefs"
          :data-page="page"
          class="skeleton-page"
        >
          <div class="skeleton-shimmer"></div>
          <span class="page-number">
            Страница {{ page }} / {{ currentChapter.pagesCount }}
          </span>
        </div>
      </template>
    </div>

    <!-- Нижняя навигация после прочтения -->
    <div class="reader-footer">
      <button
        v-if="prevChapter"
        type="button"
        class="footer-btn"
        @click="openChapter(prevChapter.id)"
      >
        ← Предыдущая глава
      </button>
      <button type="button" class="footer-btn" @click="goToManga">
        К списку глав
      </button>
      <button
        v-if="nextChapter"
        type="button"
        class="footer-btn primary"
        @click="openChapter(nextChapter.id)"
      >
        Следующая глава →
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ref,
  computed,
  watch,
  onMounted,
  onBeforeUnmount,
  nextTick,
} from "vue";
import { useRoute, useRouter } from "vue-router";
import { mangaList } from "../data/manga";

const route = useRoute();
const router = useRouter();

const mangaId = computed(() => Number(route.params.id));
const chapterId = computed(() => Number(route.params.chapterId));

const manga = computed(() => {
  return mangaList.find((item) => item.id === mangaId.value) || mangaList[0];
});

const currentIndex = computed(() => {
  if (!manga.value) return -1;
  return manga.value.chapters.findIndex((ch) => ch.id === chapterId.value);
});

const currentChapter = computed(() => {
  if (!manga.value) return undefined;
  return manga.value.chapters[currentIndex.value] || manga.value.chapters[0];
});

const totalPages = computed(() => {
  if (!currentChapter.value) return 0;
  return currentChapter.value.pages?.length || currentChapter.value.pagesCount;
});

const prevChapter = computed(() => {
  if (!manga.value || currentIndex.value <= 0) return undefined;
  return manga.value.chapters[currentIndex.value - 1];
});

const nextChapter = computed(() => {
  if (
    !manga.value ||
    currentIndex.value === -1 ||
    currentIndex.value >= manga.value.chapters.length - 1
  ) {
    return undefined;
  }
  return manga.value.chapters[currentIndex.value + 1];
});

// Якорная система и восстановление позиции скролла
const pageRefs = ref<HTMLElement[]>([]);
const activePage = ref(1);
const isRestoring = ref(false);
let observer: IntersectionObserver | null = null;
let scrollSaveTimer: ReturnType<typeof setTimeout> | null = null;

const getScrollStorageKey = () =>
  `reader-scroll-${mangaId.value}-${chapterId.value}`;

// Сохраняем точный скролл при прокрутке (с небольшой задержкой)
const handleWindowScroll = () => {
  if (isRestoring.value) return;

  if (scrollSaveTimer) clearTimeout(scrollSaveTimer);
  scrollSaveTimer = setTimeout(() => {
    sessionStorage.setItem(getScrollStorageKey(), String(window.scrollY));
  }, 150);
};

// Обновляем ?page=N в URL при попадании страницы в центр экрана
const setupObserver = () => {
  if (observer) observer.disconnect();

  observer = new IntersectionObserver(
    (entries) => {
      if (isRestoring.value) return;

      for (const entry of entries) {
        if (entry.isIntersecting) {
          const pageNum = Number(entry.target.getAttribute("data-page"));
          if (pageNum && pageNum !== activePage.value) {
            activePage.value = pageNum;
            router.replace({
              query: { ...route.query, page: String(pageNum) },
            });
          }
        }
      }
    },
    {
      // Срабатывает, когда страница пересекает центральную полосу экрана
      rootMargin: "-40% 0px -40% 0px",
      threshold: 0,
    },
  );

  pageRefs.value.forEach((el) => {
    if (el) observer?.observe(el);
  });
};

// Восстанавливаем позицию: сначала пробуем точный скролл, иначе прыгаем к якорю ?page=N
const restorePosition = async () => {
  isRestoring.value = true;
  await nextTick();

  const savedScrollY = sessionStorage.getItem(getScrollStorageKey());
  const queryPage = Number(route.query.page);

  if (savedScrollY !== null && Number(savedScrollY) > 0) {
    window.scrollTo({
      top: Number(savedScrollY),
      behavior: "instant" as ScrollBehavior,
    });
    if (queryPage >= 1 && queryPage <= totalPages.value) {
      activePage.value = queryPage;
    }
  } else if (queryPage >= 1 && queryPage <= totalPages.value) {
    activePage.value = queryPage;
    const targetEl = document.getElementById(`page-${queryPage}`);
    if (targetEl) {
      targetEl.scrollIntoView({
        behavior: "instant" as ScrollBehavior,
        block: "start",
      });
    }
  } else {
    activePage.value = 1;
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }

  // Небольшая пауза, чтобы наблюдатель не перезаписал URL во время прыжка
  setTimeout(() => {
    isRestoring.value = false;
    setupObserver();
  }, 200);
};

const loadedPages = ref<Record<number, boolean>>({});

const onImageLoad = (index: number) => {
  loadedPages.value[index] = true;
  // Если картинка догрузилась и изменила высоту ленты — корректируем позицию
  if (isRestoring.value) {
    restorePosition();
  }
};

watch(chapterId, () => {
  loadedPages.value = {};
  restorePosition();
});

onMounted(() => {
  window.addEventListener("scroll", handleWindowScroll, { passive: true });
  restorePosition();
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", handleWindowScroll);
  if (observer) observer.disconnect();
  if (scrollSaveTimer) clearTimeout(scrollSaveTimer);
});

const openChapter = (targetChapterId: number) => {
  // При переходе на новую главу начинаем её с самого верха
  sessionStorage.removeItem(
    `reader-scroll-${mangaId.value}-${targetChapterId}`,
  );
  router.push(`/manga/${mangaId.value}/chapter/${targetChapterId}`);
};

const goToManga = () => {
  router.push(`/manga/${mangaId.value}`);
};
</script>

<style scoped>
.reader-page {
  max-width: 820px;
  margin: 0 auto;
  padding: 1rem;
  color: var(--text-color);
}

.reader-toolbar {
  position: sticky;
  top: 72px; /* Закрепляем панель навигации под шапкой сайта */
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  background-color: var(--input-bg);
  padding: 12px 16px;
  border-radius: 12px;
  margin-bottom: 1.5rem;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
}

.chapter-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.current-chapter {
  font-weight: 600;
  font-size: 16px;
}

.page-indicator {
  font-size: 14px;
  font-weight: 400;
  opacity: 0.7;
  margin-left: 4px;
}

.nav-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background-color: rgba(128, 128, 128, 0.18);
  color: var(--text-color);
  border: none;
  border-radius: 8px;
  padding: 8px 12px;
  cursor: pointer;
  transition: opacity 0.2s ease;
}

.nav-btn:hover:not(:disabled) {
  opacity: 0.8;
}

.nav-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.pages-stream {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.page-wrapper {
  width: 100%;
  position: relative;
  scroll-margin-top: 140px; /* Отступ сверху при прыжке к якорю #page-N */
}

.manga-page-img {
  width: 100%;
  height: auto;
  display: block;
  border-radius: 4px;
  opacity: 0;
  position: absolute;
  top: 0;
  left: 0;
}

.manga-page-img.is-loaded {
  opacity: 1;
  position: relative;
  transition: opacity 0.25s ease;
}

.skeleton-page {
  position: relative;
  overflow: hidden;
  width: 100%;
  height: 900px;
  background-color: var(--input-bg);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  scroll-margin-top: 140px;
}
.skeleton-shimmer {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.06) 50%,
    transparent 100%
  );
  animation: shimmer 1.8s infinite;
}
@keyframes shimmer {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}
.page-number {
  position: relative;
  z-index: 1;
  opacity: 0.5;
  font-size: 16px;
}
.reader-footer {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
  margin: 2rem 0;
}
.footer-btn {
  padding: 10px 20px;
  border-radius: 20px;
  border: none;
  background-color: var(--input-bg);
  color: var(--text-color);
  font-size: 15px;
  cursor: pointer;
  transition: opacity 0.2s ease;
}
.footer-btn.primary {
  background-color: #3b82f6;
  color: white;
  font-weight: 600;
}
.footer-btn:hover {
  opacity: 0.85;
}
@media (max-width: 600px) {
  .skeleton-page {
    height: 550px;
  }
}
</style>
