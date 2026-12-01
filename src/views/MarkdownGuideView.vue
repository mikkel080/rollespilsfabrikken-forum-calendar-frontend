<template>
  <div class="view-container">
    <div class="content-container">
      <MarkdownContent
        class="md-content"
        :source="guideMd"
      />
    </div>
  </div>
</template>

<script>
import MarkdownContent from '@/components/MarkdownContent.vue';
import guideMd from '../assets/markdownGuide.md?raw';

export default {
  name: 'MarkdownGuideView',

  data() {
    return {
      guideMd,
    };
  },

  components: {
    MarkdownContent,
  },
};
</script>
