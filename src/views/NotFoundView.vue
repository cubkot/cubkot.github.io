<template>
  <div class="not-found">
    <div class="code">404</div>
    <h1>Страница не найдена</h1>
    <p>Похоже, такой манги или страницы не существует.</p>
    <div class="actions">
      <RouterLink to="/" class="btn primary">На главную</RouterLink>
      <RouterLink to="/catalog" class="btn secondary">В каталог</RouterLink>
    </div>
  </div>
</template>

<style scoped>
.not-found {
  max-width: 600px;
  margin: 4rem auto;
  padding: 2rem 1rem;
  text-align: center;
  color: var(--text-color);
}

.code {
  font-size: 96px;
  font-weight: 700;
  line-height: 1;
  color: #3b82f6;
  margin-bottom: 12px;
}

.not-found h1 {
  font-size: 28px;
  margin: 0 0 12px;
}

.not-found p {
  font-size: 16px;
  opacity: 0.75;
  margin: 0 0 2rem;
}

.actions {
  display: flex;
  justify-content: center;
  gap: 12px;
}

.btn {
  padding: 10px 24px;
  border-radius: 20px;
  text-decoration: none;
  font-weight: 600;
  font-size: 15px;
  transition: transform 0.2s ease;
}

.btn:hover {
  transform: translateY(-2px);
}

.btn.primary {
  background-color: #3b82f6;
  color: #ffffff;
}

.btn.secondary {
  background-color: var(--input-bg);
  color: var(--text-color);
}
</style>
