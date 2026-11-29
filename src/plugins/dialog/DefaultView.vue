<template>
  <div class="dg-view-wrapper">
    <div :class="['dg-content-body', { 'dg-content-body--has-title': messageHasTitle }]">
      <template v-if="messageHasTitle">
        <h6 v-if="options.html" class="dg-title" v-html="messageTitle"></h6>
        <h6 v-else class="dg-title">{{ messageTitle }}</h6>
      </template>
      <div v-if="options.html" class="dg-content" v-html="messageBody"></div>
      <div v-else class="dg-content">{{ messageBody }}</div>
      <form
        v-if="isHardConfirm || isPrompt"
        class="dg-form"
        autocomplete="off"
        @submit.prevent="submitDialogForm"
      >
        <label for="dg-input-elem" style="font-size: 13px">{{ isPrompt ? promptHelpText : hardConfirmHelpText }}</label>
        <input
          type="text"
          :placeholder="isPrompt ? '' : options.verification"
          v-model="input"
          autocomplete="off"
          id="dg-input-elem"
          ref="inputElem"
          style="width: 100%;margin-top: 10px;
                padding: 5px 15px; font-size: 16px;
                border-radius: 4px; border: 2px solid #eee"
        />
      </form>
    </div>
    <div class="dg-content-footer">
      <component
        :is="leftBtnComponent"
        @click="clickLeftBtn()"
        :loading="loading"
        :enabled="leftBtnEnabled"
        :options="options"
        :focus="leftBtnFocus"
      >
        <span v-if="options.html" v-html="leftBtnText"></span>
        <span v-else>{{ leftBtnText }}</span>
      </component>
      <component
        :is="rightBtnComponent"
        @click="clickRightBtn()"
        :loading="loading"
        :enabled="rightBtnEnabled"
        :options="options"
        :focus="rightBtnFocus"
      >
        <span v-if="options.html" v-html="rightBtnText"></span>
        <span v-else>{{ rightBtnText }}</span>
      </component>
      <div class="dg-clear"></div>
    </div>
  </div>
</template>

<script>
import DialogMixin from './dialogMixin';
import OkBtn from './OkBtn.vue';
import CancelBtn from './CancelBtn.vue';

// From vuejs-dialog 1.4.1 (MIT): components/views/default-view.vue
export default {
  name: 'DefaultView',
  mixins: [DialogMixin],
  components: {
    CancelBtn,
    OkBtn,
  },
};
</script>
