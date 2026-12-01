<template>
  <div v-html="html"></div>
</template>

<script>
import renderMarkdown from '@/markdown';

// Replaces <vue-markdown>: a single <div> with the rendered HTML, so classes set by the parent
// (e.g. md-content) land on the same element as before.
export default {
  name: 'MarkdownContent',

  props: {
    source: {
      type: String,
      default: '',
    },
  },

  computed: {
    html() {
      return renderMarkdown(this.source);
    },
  },
};
</script>
