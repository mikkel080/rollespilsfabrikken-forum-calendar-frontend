import { createApp } from 'vue';
import MarkdownEditor from '@/components/vendor/MarkdownEditor.vue';
import dialog, { dialog as dialogApi } from '@/plugins/dialog';
import App from './App.vue';
import router from './router';
import store from '@/store/store';
// Same position in the CSS order as 'vuejs-dialog/dist/vuejs-dialog.min.css' had.
import '@/plugins/dialog/vuejs-dialog.min.css';
import RolesPickerDialog from '@/components/RolesPickerDialog.vue';
import RoleEditorDialog from '@/components/RoleEditorDialog.vue';
import ForumCalendarEditorDialog from '@/components/ForumCalendarEditorDialog.vue';
import CalendarEventEditorDialog from '@/components/CalendarEventEditorDialog.vue';
import CalendarEventDeleteDialog from '@/components/CalendarEventDeleteDialog.vue';
import FileUploaderDialog from '@/components/FileUploaderDialog.vue';

const app = createApp(App);

app.component('markdown-editor', MarkdownEditor);
app.use(dialog, {
  okText: 'Fortsæt',
  cancelText: 'Fortryd',
});

dialogApi.registerComponent('role-picker-dialog', RolesPickerDialog);
dialogApi.registerComponent('role-editor-dialog', RoleEditorDialog);
dialogApi.registerComponent('forum-calendar-editor-dialog', ForumCalendarEditorDialog);
dialogApi.registerComponent('calendar-event-editor-dialog', CalendarEventEditorDialog);
dialogApi.registerComponent('calendar-event-delete-dialog', CalendarEventDeleteDialog);
dialogApi.registerComponent('file-upload-dialog', FileUploaderDialog);

// This provides a $bubble method that emits an event on ALL parent components.
app.config.globalProperties.$bubble = function $bubble(eventName, ...args) {
  let component = this;
  do {
    component.$emit(eventName, ...args);
    component = component.$parent;
  } while (component);
};

app.use(router);
app.use(store);
app.mount('#app');
