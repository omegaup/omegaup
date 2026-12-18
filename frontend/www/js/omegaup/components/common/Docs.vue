<template>
  <div class="card">
    <div class="card-header">
      <h2 class="card-title">{{ T.userDocsDocumentation }}</h2>
    </div>
    <ul v-for="(type, name) in docs" :key="name">
      <div class="h3" href="#">
        <font-awesome-icon
          :icon="getIcon(name)"
          :style="{ color: 'cornflowerblue' }"
        />
        {{ name }}
      </div>
      <li v-for="doc in type" :key="doc.name" class="list-unstyled">
        <a :href="doc.url">{{ doc.name }}</a>
      </li>
    </ul>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import T from '../../lang';
import { types } from '../../api_types';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { fas } from '@fortawesome/free-solid-svg-icons';
import { library } from '@fortawesome/fontawesome-svg-core';
library.add(fas);

export default defineComponent({
  name: 'CommonDocs',
  components: {
    'font-awesome-icon': FontAwesomeIcon,
  },
  props: {
    docs: {
      type: Object as PropType<{ [key: string]: types.UserDocument[] }>,
      required: true,
    },
  },
  data() {
    return {
      T,
    };
  },
  methods: {
    getIcon(name: number | string): string[] {
      const icon = ['fas'];
      if (name === 'pdf') {
        icon.push('file-pdf');
      } else if (name === 'md') {
        icon.push('file');
      } else {
        icon.push('folder');
      }
      return icon;
    },
  },
});
</script>
