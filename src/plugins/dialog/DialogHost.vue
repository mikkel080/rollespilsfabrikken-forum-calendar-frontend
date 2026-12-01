<template>
  <!-- vuejs-dialog appended its container to <body>; Teleport keeps that DOM position. -->
  <Teleport to="body">
    <div>
      <DialogWindow
        v-for="dialog in state.dialogs"
        :key="dialog.id"
        :options="dialog"
        :escapeKeyClose="dialog.escapeKeyClose"
        :registeredViews="state.views"
        @close="destroyDialog"
      />
    </div>
  </Teleport>
</template>

<script>
import DialogWindow from './DialogWindow.vue';
import { dialogState } from './index';

// From vuejs-dialog 1.4.1 (MIT): components/dialog.vue
export default {
  name: 'DialogHost',
  components: {
    DialogWindow,
  },
  data() {
    return {
      state: dialogState,
    };
  },
  watch: {
    'state.dialogs.length': function toggleBodyClass(count) {
      const body = document.getElementsByTagName('body')[0];
      if (!body) return;
      if (count && !body.classList.contains('dg-open')) {
        body.classList.add('dg-open');
      } else if (!count && body.classList.contains('dg-open')) {
        body.classList.remove('dg-open');
      }
    },
  },
  created() {
    document.addEventListener('keydown', this.escapeKeyListener);
  },
  unmounted() {
    document.removeEventListener('keydown', this.escapeKeyListener);
  },
  methods: {
    destroyDialog(dialogId) {
      const index = this.state.dialogs.findIndex((d) => d.id === dialogId);
      if (index !== -1) {
        this.state.dialogs.splice(index, 1);
      }
    },
    escapeKeyListener(e) {
      if (e.keyCode !== 27) return;
      const index = this.state.dialogs.length - 1;
      if (index > -1) {
        this.state.dialogs[index].escapeKeyClose = true;
      }
    },
  },
};
</script>
