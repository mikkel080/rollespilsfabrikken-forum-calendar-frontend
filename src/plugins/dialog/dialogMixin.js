/*
 * The mixin custom dialog views use (replaces 'vuejs-dialog/dist/vuejs-dialog-mixin.min').
 * From vuejs-dialog 1.4.1 (MIT): js/mixins/dialog-mixin.js + message-mixin.js + btn-mixin.js.
 * Provides: `options` prop, `loading`, `proceed(data)`, `cancel()`, `close()`.
 */
import { DIALOG_TYPES, CONFIRM_TYPES } from './constants';

export default {
  props: {
    options: {
      type: Object,
      required: true,
    },
  },
  emits: ['close'],
  data() {
    return {
      input: '',
      loading: false,
    };
  },
  computed: {
    // message-mixin
    messageHasTitle() {
      const m = this.options.message;
      return (typeof m === 'object' && m !== null) && m.title;
    },
    messageTitle() {
      return this.messageHasTitle ? this.options.message.title : null;
    },
    messageBody() {
      const m = this.options.message;
      return (typeof m === 'string') ? m : (m.body || '');
    },
    // btn-mixin
    cancelBtnDisabled() {
      return (this.options.window === DIALOG_TYPES.ALERT);
    },
    okBtnDisabled() {
      return (this.options.window === DIALOG_TYPES.CONFIRM)
        && (this.options.type === CONFIRM_TYPES.HARD)
        && (this.input !== this.options.verification);
    },
    leftBtnEnabled() {
      return (this.cancelBtnDisabled === false) || (this.options.reverse === true);
    },
    rightBtnEnabled() {
      return (this.cancelBtnDisabled === false) || (this.options.reverse === false);
    },
    leftBtnFocus() {
      return !this.isHardConfirm && (this.options.reverse === true);
    },
    rightBtnFocus() {
      return !this.isHardConfirm && (this.options.reverse === false);
    },
    leftBtnText() {
      return this.options.reverse ? this.options.okText : this.options.cancelText;
    },
    rightBtnText() {
      return this.options.reverse ? this.options.cancelText : this.options.okText;
    },
    // dialog-mixin
    loaderEnabled() {
      return !!this.options.loader;
    },
    isHardConfirm() {
      return this.options.window === DIALOG_TYPES.CONFIRM
        && this.options.type === CONFIRM_TYPES.HARD;
    },
    isPrompt() {
      return (this.options.window === DIALOG_TYPES.PROMPT);
    },
    leftBtnComponent() {
      return (this.options.reverse === false) ? 'cancel-btn' : 'ok-btn';
    },
    rightBtnComponent() {
      return (this.options.reverse === true) ? 'cancel-btn' : 'ok-btn';
    },
    hardConfirmHelpText() {
      return this.options.verificationHelp
        .replace(/\[\+:(\w+)]/g, (match, $1) => this.options[$1] || match);
    },
    promptHelpText() {
      return this.options.promptHelp
        .replace(/\[\+:(\w+)]/g, (match, $1) => this.options[$1] || match);
    },
  },
  mounted() {
    if (this.isHardConfirm && this.$refs.inputElem) this.$refs.inputElem.focus();
  },
  methods: {
    clickRightBtn() {
      if (this.options.reverse) this.cancel();
      else this.proceed(this.getDefaultData());
    },
    clickLeftBtn() {
      if (this.options.reverse) this.proceed(this.getDefaultData());
      else this.cancel();
    },
    submitDialogForm() {
      if (!this.okBtnDisabled) this.proceed(this.getDefaultData());
    },
    getDefaultData() {
      return this.isPrompt ? this.input : null;
    },
    proceed(withData = null) {
      if (this.loaderEnabled) {
        this.switchLoadingState(true);
        this.options.promiseResolver({
          close: this.close,
          loading: this.switchLoadingState,
          data: withData,
        });
      } else {
        this.options.promiseResolver({
          data: withData,
        });
        this.close();
      }
    },
    cancel() {
      if (this.loading === true) return;
      this.close();
    },
    switchLoadingState(loading = null) {
      this.loading = loading === null ? !this.loading : !!loading;
    },
    close() {
      this.$emit('close');
    },
  },
};
