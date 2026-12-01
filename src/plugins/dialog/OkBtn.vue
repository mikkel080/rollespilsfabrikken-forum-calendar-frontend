<template>
  <button
    v-if="enabled"
    :class="['dg-btn', 'dg-btn--ok', { 'dg-btn--loading': loading }, { 'dg-pull-right': !options.reverse }]"
    @click.prevent="proceed()"
    ref="btn"
    :disabled="isDisabled"
  >
    <span class="dg-btn-content">
      <slot></slot>
      <span v-if="softConfirm">({{ clicksRemaining }})</span>
    </span>
    <BtnLoader v-if="loading" />
  </button>
</template>

<script>
import BtnLoader from './BtnLoader.vue';
import { CONFIRM_TYPES } from './constants';

// From vuejs-dialog 1.4.1 (MIT): components/ok-btn.vue
export default {
  name: 'OkBtn',
  components: {
    BtnLoader,
  },
  props: {
    enabled: { type: Boolean, default: true },
    options: { type: Object, required: true },
    focus: { type: Boolean, default: false },
    loading: { type: Boolean, default: false },
  },
  // Must be declared: 'click' is also a native event, and an undeclared listener would fall
  // through to the <button> and fire twice.
  emits: ['click'],
  data() {
    return {
      clicksCount: 0,
    };
  },
  mounted() {
    if (this.focus) this.$refs.btn.focus();
  },
  computed: {
    softConfirm() {
      return (this.options.type === CONFIRM_TYPES.SOFT);
    },
    isDisabled() {
      return (this.$parent.okBtnDisabled);
    },
    clicksRemaining() {
      return Math.max((this.options.clicksCount - this.clicksCount), 0);
    },
  },
  methods: {
    proceed() {
      if (!this.isDisabled && this.validateProceed()) {
        this.$emit('click');
      }
    },
    validateProceed() {
      if (this.options.type === CONFIRM_TYPES.SOFT) {
        this.clicksCount += 1;
        return (this.clicksCount >= this.options.clicksCount);
      }
      return true;
    },
  },
};
</script>
