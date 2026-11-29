<template>
  <button
    v-if="enabled"
    :class="['dg-btn', 'dg-btn--cancel', { 'dg-pull-right': options.reverse }]"
    @click.prevent="$emit('click')"
    ref="btn"
  >
    <slot></slot>
  </button>
</template>

<script>
// From vuejs-dialog 1.4.1 (MIT): components/cancel-btn.vue
export default {
  name: 'CancelBtn',
  props: {
    enabled: { type: Boolean, default: true },
    options: { type: Object, required: true },
    focus: { type: Boolean, default: false },
    loading: { type: Boolean, default: false },
  },
  // Declared so the parent's @click doesn't also fall through as a native listener (double fire).
  emits: ['click'],
  mounted() {
    if (this.focus) this.$refs.btn.focus();
  },
};
</script>
