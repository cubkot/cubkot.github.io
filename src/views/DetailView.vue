<template>
  <div class="detail-container">
    <button type="button" class="back-btn" @click="goBack">
      <i class="codicon codicon-arrow-left"></i>
      Назад
    </button>

    <div class="detail-card">
      <div class="detail-icon">
        <i :class="['codicon', sectionInfo.icon]"></i>
      </div>

      <div class="detail-content">
        <span class="badge">{{ sectionInfo.label }}</span>
        <h1>{{ pageTitle }}</h1>
        <p class="description">
          {{ sectionInfo.description }}
        </p>

        <!-- Блок с главами показываем только для манги и каталога -->
        <div v-if="isMangaSection" class="chapters-list">
          <h3>Список глав</h3>
          <div class="chapter-item" v-for="chapter in 5" :key="chapter">
            <span>Глава {{ chapter }}</span>
            <button type="button" class="read-btn">Читать</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";

const route = useRoute();
const router = useRouter();

// Получаем параметры из URL (например, section = "manga", id = "3")
const section = computed(() => route.params.section);
const id = computed(() => route.params.id);

// Настройки отображения для каждого раздела
const sectionConfig = {
  star: {
    label: "Топ выбор",
    icon: "codicon-lightbulb-sparkle",
    titlePrefix: "top",
    description: "Лучшая манга по версии редакции и читателей.",
  },
  catalog: {
    label: "Каталог",
    icon: "codicon-notebook",
    titlePrefix: "catalog",
    description: "Подборка тайтлов из выбранного раздела каталога.",
  },
  manga: {
    label: "Манга",
    icon: "codicon-book",
    titlePrefix: "manga",
    description: "Описание сюжета, жанры и список доступных глав для чтения.",
  },
  "about-us": {
    label: "О проекте",
    icon: "codicon-person",
    titlePrefix: "about us",
    description: "Добро пожаловать на наш портал для чтения манги!",
  },
};

const sectionInfo = computed(() => {
  return (
    sectionConfig[section.value] || {
      label: "Раздел",
      icon: "codicon-file",
      titlePrefix: "Элемент",
      description: "Подробная информация о выбранном элементе.",
    }
  );
});

const pageTitle = computed(() => {
  if (section.value === "about-us") return "О нас";
  return `${sectionInfo.value.titlePrefix}${id.value}`;
});

const isMangaSection = computed(() => {
  return ["manga", "catalog", "star"].includes(section.value);
});

const goBack = () => {
  // Если в истории браузера есть предыдущая страница — возвращаемся назад, иначе на главную
  if (window.history.length > 1) {
    router.back();
  } else {
    router.push("/");
  }
};
</script>

<style scoped>
.detail-container {
  max-width: 900px;
  width: 100%;
  margin: 20px auto;
  padding: 1rem;
  box-sizing: border-box;
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background-color: var(--input-bg);
  color: var(--text-color);
  border: none;
  border-radius: 12px;
  padding: 10px 18px;
  font-size: 1rem;
  cursor: pointer;
  margin-bottom: 20px;
  transition:
    transform 0.2s ease,
    opacity 0.2s ease;
}

.back-btn:hover {
  transform: translateX(-4px);
  opacity: 0.9;
}

.detail-card {
  display: flex;
  gap: 30px;
  background-color: var(--card-bg);
  color: #1f2937;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.detail-icon {
  min-width: 180px;
  height: 240px;
  background-color: #f0f2f5;
  border-radius: 8px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.detail-icon i {
  font-size: 64px;
  color: #1f2937;
}

.detail-content {
  flex: 1;
}

.badge {
  display: inline-block;
  background-color: #e5dbff;
  color: #5f3dc4;
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 0.85rem;
  font-weight: 600;
  margin-bottom: 10px;
}

.detail-content h1 {
  margin: 0 0 12px;
  font-size: 2rem;
  color: #1f2937;
}

.description {
  font-size: 1.1rem;
  line-height: 1.5;
  color: #4b5563;
  margin-bottom: 24px;
}

.chapters-list h3 {
  margin: 0 0 12px;
  font-size: 1.2rem;
}

.chapter-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 14px;
  background-color: #f8f9fa;
  border-radius: 8px;
  margin-bottom: 8px;
}

.read-btn {
  background-color: #2a2a2a;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 6px 14px;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.read-btn:hover {
  background-color: #444444;
}

@media (max-width: 640px) {
  .detail-card {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  .detail-icon {
    width: 100%;
    height: 180px;
  }
}
</style>
