<template>
  <div class="pub-layout">
    <header class="pub-header">
      <div class="pub-container pub-nav-row">
        <NuxtLink to="/" class="pub-brand">
          <span class="pub-dot" />
          <span>WorkFlow</span>
        </NuxtLink>

        <nav class="pub-links">
          <NuxtLink to="/" active-class="active">Главная</NuxtLink>
          <NuxtLink to="/articles" active-class="active">Статьи</NuxtLink>
          <NuxtLink to="/faq" active-class="active">FAQ</NuxtLink>
          <NuxtLink to="/help" active-class="active">Help Center</NuxtLink>
        </nav>

        <NuxtLink to="/requests" class="btn btn-primary" style="padding: 8px 16px">
          Кабинет заявок
        </NuxtLink>
      </div>
    </header>

    <main class="pub-container pub-main">
      <slot />
    </main>

    <footer class="pub-footer">
      <div class="pub-container" style="display: flex; justify-content: space-between; flex-wrap: wrap; gap: 12px">
        <span>© 2026 WorkFlow • Система управления обращениями и SLA</span>
        <div style="display: flex; gap: 16px">
          <NuxtLink to="/faq">Частые вопросы</NuxtLink>
          <NuxtLink to="/help">Поддержка</NuxtLink>
          <NuxtLink to="/articles">База знаний</NuxtLink>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.pub-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.pub-container {
  width: 100%;
  max-width: 1120px;
  margin: 0 auto;
  padding: 0 24px;
}
.pub-header {
  background: var(--bg-sidebar);
  border-bottom: 1px solid var(--border-color);
  padding: 16px 0;
}
.pub-nav-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}
.pub-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 20px;
  font-weight: 700;
}
.pub-dot {
  width: 12px;
  height: 12px;
  border-radius: 4px;
  background: var(--accent);
}
.pub-links {
  display: flex;
  gap: 24px;
  font-size: 14px;
  color: var(--text-secondary);
}
.pub-links a:hover,
.pub-links a.active {
  color: var(--text-primary);
}
.pub-main {
  flex: 1;
  padding-top: 40px;
  padding-bottom: 56px;
}
.pub-footer {
  border-top: 1px solid var(--border-color);
  padding: 24px 0;
  font-size: 13px;
  color: var(--text-secondary);
}
</style>
