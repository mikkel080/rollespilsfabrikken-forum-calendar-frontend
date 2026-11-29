// From vuejs-dialog 1.4.1 (MIT, Godofbrowser): src/plugin/js/constants.js
export const DIALOG_TYPES = {
  ALERT: 'alert',
  CONFIRM: 'confirm',
  PROMPT: 'prompt',
};

export const CONFIRM_TYPES = {
  BASIC: 'basic',
  SOFT: 'soft',
  HARD: 'hard',
};

export const ANIMATION_TYPES = {
  FADE: 'dg-fade',
  ZOOM: 'dg-zoom',
  BOUNCE: 'dg-bounce',
};

export const DEFAULT_OPTIONS = {
  html: false,
  loader: false,
  reverse: false,
  backdropClose: false,
  okText: 'Continue',
  cancelText: 'Close',
  view: null,
  type: CONFIRM_TYPES.BASIC,
  window: DIALOG_TYPES.CONFIRM,
  message: 'Proceed with the request?',
  clicksCount: 3,
  animation: 'zoom',
  customClass: '',
  verification: 'continue',
  verificationHelp: 'Type "[+:verification]" below to confirm',
  promptHelp: 'Type in the box below and click "[+:okText]"',
};
