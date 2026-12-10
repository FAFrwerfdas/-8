<script setup lang="ts">
const emit = defineEmits<{
  close: []
}>()

const email = ref('')
const question = ref('')
const sent = ref(false)

const submitQuestion = () => {
  if (!email.value.trim() || !question.value.trim()) return
  sent.value = true
}
</script>

<template>
  <div class="modal-backdrop" @click.self="emit('close')">
    <div class="card" style="width: 100%; max-width: 460px">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px">
        <h2 style="font-size: 18px">Задать вопрос поддержке</h2>
        <button type="button" class="btn btn-ghost" style="padding: 4px 10px" @click="emit('close')">✕</button>
      </div>

      <div v-if="sent" style="padding: 12px 0">
        <p style="color: #34d399; margin-bottom: 16px">
          Спасибо! Ваш вопрос отправлен дежурному оператору. Ответ придёт на {{ email }}.
        </p>
        <button type="button" class="btn btn-primary" style="width: 100%" @click="emit('close')">
          Закрыть
        </button>
      </div>

      <form v-else @submit.prevent="submitQuestion">
        <div class="form-group">
          <label class="form-label">Ваш Email для ответа</label>
          <input v-model="email" type="email" class="form-control" placeholder="name@company.ru" required>
        </div>
        <div class="form-group">
          <label class="form-label">Суть вопроса</label>
          <textarea v-model="question" class="form-control" placeholder="Опишите, что не удалось найти в базе знаний..." required />
        </div>
        <div style="display: flex; gap: 10px; justify-content: flex-end">
          <button type="button" class="btn btn-secondary" @click="emit('close')">Отмена</button>
          <button type="submit" class="btn btn-primary">Отправить вопрос</button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(10, 11, 20, 0.75);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 50;
}
</style>
