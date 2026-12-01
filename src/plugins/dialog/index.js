/*
 * Vue 3 port of vuejs-dialog 1.4.1 (MIT, Godofbrowser), limited to what this app uses:
 * $dialog.alert / confirm / prompt, custom views registered by name, the `loader` flow,
 * escape-to-close and the same DOM/classes, so vuejs-dialog.min.css styles it unchanged.
 *
 * Semantics kept from the original:
 * - The promise resolves with { data } (or { data, close, loading } when `loader` is set)
 *   when OK is clicked, and rejects once the dialog has finished closing otherwise.
 * - The container renders at the end of <body> (here via <Teleport> in DialogHost).
 *
 * The stylesheet (vuejs-dialog.min.css) is imported in main.js, at the same point in the
 * CSS order as before.
 */
import { markRaw, reactive } from 'vue';
import { DEFAULT_OPTIONS, DIALOG_TYPES } from './constants';

export const dialogState = reactive({
  dialogs: [],
  views: {},
});

let globalOptions = { ...DEFAULT_OPTIONS };
let counter = 0;

function open(type, localOptions = {}) {
  return new Promise((resolve, reject) => {
    counter += 1;
    dialogState.dialogs.push({
      ...globalOptions,
      ...localOptions,
      id: `dialog.${Date.now()}.${counter}`,
      window: type,
      promiseResolver: resolve,
      promiseRejecter: reject,
      escapeKeyClose: false,
    });
  });
}

export const dialog = {
  alert(message = null, options = {}) {
    if (message) options.message = message; // eslint-disable-line no-param-reassign
    return open(DIALOG_TYPES.ALERT, options);
  },
  prompt(message = null, options = {}) {
    if (message) options.message = message; // eslint-disable-line no-param-reassign
    return open(DIALOG_TYPES.PROMPT, options);
  },
  confirm(message = null, options = {}) {
    if (message) options.message = message; // eslint-disable-line no-param-reassign
    return open(DIALOG_TYPES.CONFIRM, options);
  },
  registerComponent(name, component) {
    dialogState.views[name] = markRaw(component);
  },
};

export default {
  install(app, options = {}) {
    globalOptions = { ...DEFAULT_OPTIONS, ...options };
    app.config.globalProperties.$dialog = dialog;
  },
};
