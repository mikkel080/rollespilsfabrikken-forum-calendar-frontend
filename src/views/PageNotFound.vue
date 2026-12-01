<template>
  <div class="not-found-wrapper">
    <h1>Siden blev ikke fundet!</h1>
    <router-link :to="{ name: 'home' }">Tilbage til hovedsiden?</router-link>
  </div>
</template>

<style lang="scss" scoped>
@use '@/assets/scss/theme' as *;

.not-found-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;

  a {
    margin-top: 1rem;
    color: $primary-text;
  }
}
</style>
