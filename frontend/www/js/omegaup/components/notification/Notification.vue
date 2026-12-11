<template>
  <div class="d-flex align-items-center flex-wrap px-4">
    <hr class="w-100 my-2" />
    <div class="w-100 d-flex justify-content-between">
      <div class="notification-date">
        {{ date }}
      </div>
      <button
        type="button"
        class="close"
        :aria-label="T.wordsClose"
        :title="T.wordsClose"
        @click.prevent="$emit('remove', notification, null)"
      >
        <font-awesome-icon
          v-if="useFontAwesomeIcons"
          icon="times"
          aria-hidden="true"
        />
        <template v-else>❌</template>
      </button>
    </div>
    <div
      class="w-100 d-flex align-items-center pt-1"
      :class="{ 'notification-link': url }"
      @click="handleClick"
    >
      <span
        v-if="fontAwesomeIcon"
        class="notification-icon d-flex align-items-center justify-content-center flex-shrink-0 mr-2"
        :class="fontAwesomeIconColorClass"
        aria-hidden="true"
      >
        <font-awesome-icon :icon="fontAwesomeIcon" />
      </span>
      <img
        v-else
        class="notification-image d-block flex-shrink-0 mr-2"
        :src="iconUrl"
        alt=""
        aria-hidden="true"
      />
      <div class="notification-content flex-grow-1 text-break">
        <template v-if="notificationMarkdown">
          <omegaup-markdown :markdown="notificationMarkdown"></omegaup-markdown>
        </template>
        <template v-else-if="url">
          <a :href="url">
            {{ text }}
          </a>
        </template>
        <template v-else>
          {{ text }}
        </template>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import type { PropType } from 'vue';
import type { types } from '../../api_types';
import T from '../../lang';
import * as ui from '../../ui';
import * as time from '../../time';

import omegaup_Markdown from '../Markdown.vue';

import { library } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import {
  faBan,
  faEnvelope,
  faExclamationTriangle,
  faInfoCircle,
  faTimes,
} from '@fortawesome/free-solid-svg-icons';
library.add(faBan, faEnvelope, faExclamationTriangle, faInfoCircle, faTimes);

export default defineComponent({
  name: 'Notification',
  components: {
    FontAwesomeIcon,
    'omegaup-markdown': omegaup_Markdown,
  },
  props: {
    notification: {
      type: Object as PropType<types.Notification>,
      required: true,
    },
    useFontAwesomeIcons: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    return {
      T,
    };
  },
  computed: {
    fontAwesomeIcon(): string | null {
      if (!this.useFontAwesomeIcons) {
        return null;
      }

      const iconMap: Record<string, string> = {
        '/media/banned.svg': 'ban',
        '/media/warning.svg': 'exclamation-triangle',
        '/media/email.svg': 'envelope',
        '/media/info.png': 'info-circle',
      };

      if (this.notification.contents.body) {
        return iconMap[this.notification.contents.body.iconUrl] ?? null;
      }

      switch (this.notification.contents.type) {
        case 'badge':
          return null;
        case 'demotion':
          if (this.notification.contents.status === 'banned') {
            return 'ban';
          }
          return 'exclamation-triangle';
        case 'general_notification':
          return 'envelope';
        default:
          return 'info-circle';
      }
    },

    fontAwesomeIconColorClass(): string {
      switch (this.fontAwesomeIcon) {
        case 'ban':
          return 'text-danger';
        case 'exclamation-triangle':
          return 'text-warning';
        case 'envelope':
          return 'text-secondary';
        case 'info-circle':
          return 'text-info';
        default:
          return '';
      }
    },

    iconUrl(): string {
      if (this.notification.contents.body) {
        return this.notification.contents.body.iconUrl;
      }

      switch (this.notification.contents.type) {
        case 'badge':
          return `/media/dist/badges/${this.notification.contents.badge}.svg`;
        case 'demotion':
          if (this.notification.contents.status === 'banned') {
            return '/media/banned.svg';
          }
          return '/media/warning.svg';
        case 'general_notification':
          return '/media/email.svg';
        default:
          return '/media/info.png';
      }
    },

    text(): string {
      switch (this.notification.contents.type) {
        case 'demotion':
          return this.notification.contents.message || '';
        case 'general_notification':
          return this.notification.contents.message || '';
        default:
          return '';
      }
    },

    notificationMarkdown(): string {
      if (this.notification.contents.body) {
        return ui.formatString(
          T[this.notification.contents.body.localizationString],
          this.notification.contents.body.localizationParams,
        );
      }
      switch (this.notification.contents.type) {
        case 'badge':
          return ui.formatString(T.notificationNewBadge, {
            badgeName: T[`badge_${this.notification.contents.badge}_name`],
          });
        default:
          return '';
      }
    },

    url(): string {
      if (this.notification.contents.body) {
        return this.notification.contents.body.url;
      }

      switch (this.notification.contents.type) {
        case 'general_notification':
          return this.notification.contents.url || '';
        case 'badge':
          return `/badge/${this.notification.contents.badge}/`;
        case 'demotion':
          // TODO: Add link to problem page.
          return '';
        default:
          return '';
      }
    },

    date(): string {
      return time.formatDateLocalHHMM(this.notification.timestamp);
    },
  },
  methods: {
    handleClick(): void {
      if (this.url) {
        this.$emit('remove', this.notification, this.url);
      }
    },
  },
});
</script>

<style lang="scss" scoped>
@import '../../../../sass/main.scss';
.close {
  font-size: inherit;
}

.notification-date {
  font-size: 0.8rem;
  color: var(--notifications-notification-date-font-color);
}

.notification-icon,
.notification-image {
  width: 50px;
  height: 50px;
}

.notification-icon {
  font-size: 2rem;
}

.notification-content {
  min-width: 0;
}

@media only screen and (max-width: 575.98px) {
  .notification-icon,
  .notification-image {
    width: 2.25rem;
    height: 2.25rem;
  }

  .notification-icon {
    font-size: 1.5rem;
  }
}

.notification-link {
  cursor: pointer;

  &:hover {
    background-color: rgba(
      var(--notifications-notification-link-background-color--hover),
      0.05
    );
  }
}
</style>
