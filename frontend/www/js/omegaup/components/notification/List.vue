<template>
  <li class="nav-item dropdown d-lg-flex align-items-center">
    <a
      aria-expanded="false"
      aria-haspopup="true"
      class="nav-link dropdown-toggle px-2 notification-toggle"
      data-toggle="dropdown"
      href="#"
      role="button"
    >
      <font-awesome-icon :icon="['fas', 'bell']" />
      <span
        v-show="!!notifications.length"
        class="badge badge-danger count-badge"
        >{{ notifications.length }}</span
      ></a
    >
    <div
      class="dropdown-menu dropdown-menu-right notification-dropdown position-absolute mt-2"
    >
      <div v-if="notifications.length === 0" class="text-center">
        {{ T.notificationsNoNewNotifications }}
      </div>
      <a
        v-else
        class="dropdown-item"
        href="#"
        @click="$emit('read', notifications, null)"
      >
        {{ T.notificationsMarkAllAsRead }} ✔️
      </a>
      <transition-group name="list"
        ><omegaup-notification
          v-for="notification in notifications"
          :key="notification.notification_id"
          data-notification-list
          :notification="notification"
          @remove="readSingleNotification"
        ></omegaup-notification
      ></transition-group>
    </div>
  </li>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import type { PropType } from 'vue';
import type { types } from '../../api_types';
import T from '../../lang';
import Notification from './Notification.vue';

import { library } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { faBell } from '@fortawesome/free-solid-svg-icons';
library.add(faBell);

export default defineComponent({
  name: 'NotificationList',
  components: {
    FontAwesomeIcon,
    'omegaup-notification': Notification,
  },
  props: {
    notifications: {
      type: Array as PropType<types.Notification[]>,
      default: () => [],
    },
  },
  data() {
    return {
      T,
    };
  },
  methods: {
    readSingleNotification(
      notification: types.Notification,
      url?: string,
    ): void {
      this.$emit('read', [notification], url);
    },
  },
});
</script>

<style lang="scss" scoped>
.notification-toggle {
  font-size: 1.4rem;
  position: relative;
}

.count-badge {
  position: absolute;
  bottom: 0;
  right: 0.9rem;
  font-size: 0.75rem;
  display: block;
}

.navbar-expand-lg .navbar-nav .dropdown-menu {
  min-width: 84vw;
  @media only screen and (min-width: 767px) {
    min-width: 35rem;
  }
}

.notification-dropdown {
  max-width: 100vw;
  max-height: 600px;
  overflow-y: auto;
}

/* Transitions */
.list-enter-active,
.list-leave-active {
  transition: all 0.75s;
}

.list-enter,
.list-leave-to {
  opacity: 0;
}

@media only screen and (max-width: 991px) {
  .notification-dropdown {
    position: fixed !important;
    top: 60px !important; /* adjust if needed */
    right: 10px !important;
    left: 10px !important;
    width: auto !important;
    min-width: unset !important;
    max-width: unset !important;
  }
}
</style>
