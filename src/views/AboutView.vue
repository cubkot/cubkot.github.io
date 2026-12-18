<template>
  <div class="about-page">
    <!-- Главный блок -->
    <section class="hero-card">
      <div class="hero-icon">
        <i class="codicon codicon-sparkle"></i>
      </div>
      <h1>О нашем портале</h1>
      <p class="subtitle">
        Уютное пространство для чтения манги, манхвы и комиксов с удобной
        навигацией, живым поиском и праздничной атмосферой.
      </p>
    </section>

    <!-- Живая статистика из базы проекта -->
    <section class="stats-grid">
      <div class="stat-box">
        <span class="stat-number">{{ mangaList.length }}</span>
        <span class="stat-label">Тайтлов в каталоге</span>
      </div>
      <div class="stat-box">
        <span class="stat-number">{{ totalChapters }}</span>
        <span class="stat-label">Доступных глав</span>
      </div>
      <div class="stat-box">
        <span class="stat-number">{{ uniqueTypesCount }}</span>
        <span class="stat-label">Жанровых форматов</span>
      </div>
    </section>

    <!-- Карточки преимуществ -->
    <section class="features-grid">
      <div class="feature-card">
        <i class="codicon codicon-lightbulb-sparkle"></i>
        <h3>Умный рандомайзер</h3>
        <p>
          Не знаете, что почитать? Нажмите на звезду на главной странице, и мы
          подберём случайный тайтл.
        </p>
      </div>

      <div class="feature-card">
        <i class="codicon codicon-filter"></i>
        <h3>Гибкий каталог</h3>
        <p>
          Фильтруйте произведения сразу по нескольким тегам, годам выпуска и
          количеству глав.
        </p>
      </div>

      <div class="feature-card">
        <i class="codicon codicon-color-mode"></i>
        <h3>Комфортное чтение</h3>
        <p>
          Переключайте тёмную и светлую темы в один клик и читайте главы в
          удобном вертикальном формате.
        </p>
      </div>
    </section>

    <div class="actions">
      <RouterLink to="/" class="cta-btn secondary">
        <i class="codicon codicon-home"></i>
        На главную
      </RouterLink>
      <RouterLink to="/catalog" class="cta-btn">
        Перейти в каталог
        <i class="codicon codicon-arrow-right"></i>
      </RouterLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { mangaList } from "../data/manga";

const totalChapters = computed(() => {
  return mangaList.reduce((sum, item) => sum + item.chapters.length, 0);
});

const uniqueTypesCount = computed(() => {
  return new Set(mangaList.map((item) => item.type)).size;
});
</script>

<style scoped>
.about-page {
  max-width: 1000px;
  margin: 20px auto 3rem;
  padding: 1rem;
  color: var(--text-color);
}

.hero-card {
  text-align: center;
  background-color: var(--input-bg);
  padding: 3rem 2rem;
  border-radius: 16px;
  margin-bottom: 2rem;
}

.hero-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background-color: rgba(59, 130, 246, 0.15);
  color: #3b82f6;
  margin-bottom: 1rem;
}

.hero-icon i {
  font-size: 32px;
}

.hero-card h1 {
  font-size: 32px;
  margin: 0 0 1rem;
}

.subtitle {
  max-width: 620px;
  margin: 0 auto;
  font-size: 17px;
  line-height: 1.6;
  opacity: 0.8;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-box {
  background-color: var(--input-bg);
  padding: 1.5rem;
  border-radius: 12px;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.stat-number {
  font-size: 32px;
  font-weight: 700;
  color: #3b82f6;
}

.stat-label {
  font-size: 14px;
  opacity: 0.75;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
  margin-bottom: 2.5rem;
}

.feature-card {
  background-color: var(--input-bg);
  padding: 1.5rem;
  border-radius: 12px;
  transition: transform 0.2s ease;
}

.feature-card:hover {
  transform: translateY(-4px);
}

.feature-card i {
  font-size: 28px;
  color: #3b82f6;
  margin-bottom: 12px;
  display: inline-block;
}

.feature-card h3 {
  font-size: 18px;
  margin: 0 0 8px;
}

.feature-card p {
  font-size: 14px;
  line-height: 1.5;
  opacity: 0.75;
  margin: 0;
}

.actions {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 14px;
}

.cta-btn.secondary {
  background-color: var(--input-bg);
  color: var(--text-color);
}

.cta-btn.secondary:hover {
  background-color: rgba(128, 128, 128, 0.25);
}

.cta-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background-color: #3b82f6;
  color: #ffffff;
  text-decoration: none;
  padding: 12px 28px;
  border-radius: 24px;
  font-size: 16px;
  font-weight: 600;
  transition:
    background-color 0.2s ease,
    transform 0.2s ease;
}

.cta-btn:hover {
  background-color: #2563eb;
  transform: translateY(-2px);
}

@media (max-width: 768px) {
  .stats-grid,
  .features-grid {
    grid-template-columns: 1fr;
  }
}
</style>
