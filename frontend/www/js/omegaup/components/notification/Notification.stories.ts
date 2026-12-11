import { Meta, StoryObj } from '@storybook/vue';
import Notification from './Notification.vue';
import NotificationList from './List.vue';
import type { types } from '../../api_types';

const baseTimestamp = new Date('2026-01-15T12:00:00Z');

const sampleNotifications: types.Notification[] = [
  {
    notification_id: 1,
    contents: {
      type: 'demotion',
      status: 'banned',
      message: 'Your problem "example-problem" has been banned.',
    },
    timestamp: baseTimestamp,
  },
  {
    notification_id: 2,
    contents: {
      type: 'demotion',
      status: 'warning',
      message: 'Your problem "example-problem" received a warning.',
    },
    timestamp: new Date('2026-01-15T12:05:00Z'),
  },
  {
    notification_id: 3,
    contents: {
      type: 'general_notification',
      message: 'Welcome to the new contest season on omegaUp!',
      url: 'https://omegaup.com/',
    },
    timestamp: new Date('2026-01-15T12:10:00Z'),
  },
];

const meta: Meta<typeof Notification> = {
  component: Notification,
  title: 'Components/Notification/Notification',
  args: {
    useFontAwesomeIcons: true,
  },
  argTypes: {
    useFontAwesomeIcons: {
      control: 'boolean',
      description:
        'Use Font Awesome icons for generic notification types and close button instead of legacy icons',
    },
    onRemove: { action: 'remove' },
    onRead: { action: 'read' },
  },
};

export default meta;

type Story = StoryObj<typeof meta>;

export const DemotionBanned: Story = {
  args: {
    notification: sampleNotifications[0],
  },
};

export const DemotionWarning: Story = {
  args: {
    notification: sampleNotifications[1],
  },
};

export const GeneralNotification: Story = {
  args: {
    notification: sampleNotifications[2],
  },
};

export const Informational: Story = {
  args: {
    notification: {
      notification_id: 4,
      contents: {
        type: 'course-registration-rejected',
        body: {
          localizationString: 'notificationCourseRegistrationRejected',
          localizationParams: { courseName: 'Algorithms 101' },
          url: '/course/',
          iconUrl: '/media/info.png',
        },
      },
      timestamp: new Date('2026-01-15T12:15:00Z'),
    },
  },
};

export const DefaultFallback: Story = {
  args: {
    notification: {
      notification_id: 5,
      contents: {
        type: 'unknown_type',
      },
      timestamp: new Date('2026-01-15T12:20:00Z'),
    },
  },
};

export const BadgeNotification: Story = {
  args: {
    notification: {
      notification_id: 6,
      contents: {
        type: 'badge',
        badge: '100solvedProblems',
      },
      timestamp: new Date('2026-01-15T12:25:00Z'),
    },
  },
};

export const CustomImage: Story = {
  args: {
    notification: {
      notification_id: 7,
      contents: {
        type: 'custom-notification',
        body: {
          localizationString: 'notificationCourseRegistrationRejected',
          localizationParams: { courseName: 'Custom Icon Course' },
          url: '',
          iconUrl: '/media/quality-badge.png',
        },
      },
      timestamp: new Date('2026-01-15T12:30:00Z'),
    },
  },
};

export const MobileLongMessage: Story = {
  args: {
    notification: {
      notification_id: 8,
      contents: {
        type: 'demotion',
        status: 'banned',
        message:
          'This is a very long notification message with an unbroken URL https://omegaup.com/arena/problem/very_long_problem_alias_name_that_should_wrap_cleanly_on_mobile_viewports/ to verify wrapping behavior.',
      },
      timestamp: baseTimestamp,
    },
  },
  decorators: [
    () => ({
      template:
        '<div class="border rounded py-2" style="max-width: 340px;"><story /></div>',
    }),
  ],
};

export const DismissInteraction: Story = {
  args: {
    notification: sampleNotifications[0],
  },
  render: (args) => ({
    components: { Notification },
    props: Object.keys(args),
    data() {
      return {
        dismissed: false,
      };
    },
    methods: {
      handleRemove(notification: types.Notification, url: string | null): void {
        this.dismissed = true;
        (args as Record<string, (...params: unknown[]) => void>).onRemove?.(
          notification,
          url,
        );
      },
      reset(): void {
        this.dismissed = false;
      },
    },
    template: `
      <div class="border rounded p-2" style="max-width: 480px;">
        <notification
          v-if="!dismissed"
          :notification="notification"
          :use-font-awesome-icons="useFontAwesomeIcons"
          @remove="handleRemove"
        />
        <div v-else class="text-center py-3 text-muted">
          Notification dismissed.
          <button
            type="button"
            class="btn btn-sm btn-outline-primary ml-2"
            @click="reset"
          >
            Reset
          </button>
        </div>
      </div>
    `,
  }),
};

export const MarkAllAsReadInteraction: Story = {
  render: (args) => ({
    components: { NotificationList },
    data() {
      return {
        notifications: [...sampleNotifications],
        isOpen: false,
      };
    },
    methods: {
      syncDropdownDomState(): void {
        const root = this.$el as HTMLElement | undefined;
        if (!root) return;
        const dropdown = root.querySelector('.nav-item.dropdown');
        const toggle = root.querySelector('a.notification-toggle');
        const menu = root.querySelector('.dropdown-menu');
        if (dropdown) {
          dropdown.classList.toggle('show', this.isOpen);
        }
        if (menu) {
          menu.classList.toggle('show', this.isOpen);
        }
        if (toggle) {
          toggle.setAttribute('aria-expanded', String(this.isOpen));
        }
      },
      handleDomClick(event: MouseEvent): void {
        const target = event.target as HTMLElement | null;
        const toggle = target?.closest('a[data-toggle="dropdown"]');
        if (toggle) {
          event.preventDefault();
          this.isOpen = !this.isOpen;
          this.syncDropdownDomState();
          return;
        }
        const anchor = target?.closest('a');
        if (anchor) {
          // Prevent Storybook from navigating away when clicking '#' or notification links.
          event.preventDefault();
        }
      },
      handleRead(
        notificationsToRead: types.Notification[],
        url: string | null,
      ): void {
        (args as Record<string, (...params: unknown[]) => void>).onRead?.(
          notificationsToRead,
          url,
        );
        const idsToRemove = new Set(
          notificationsToRead.map((n) => n.notification_id),
        );
        this.notifications = this.notifications.filter(
          (n: types.Notification) => !idsToRemove.has(n.notification_id),
        );
      },
      reset(): void {
        this.notifications = [...sampleNotifications];
        this.isOpen = true;
        this.$nextTick(() => {
          this.syncDropdownDomState();
        });
      },
    },
    template: `
      <div class="p-3" @click="handleDomClick">
        <nav class="navbar navbar-expand navbar-light bg-light rounded justify-content-between">
          <span class="navbar-text text-muted small">
            Click the bell icon to open notifications
          </span>
          <ul class="navbar-nav">
            <notification-list
              :notifications="notifications"
              @read="handleRead"
            />
          </ul>
        </nav>
        <div class="mt-3">
          <button
            v-if="notifications.length === 0"
            type="button"
            class="btn btn-sm btn-outline-primary"
            @click="reset"
          >
            Reset Notifications
          </button>
        </div>
      </div>
    `,
  }),
};

export const LinkNavigationInteraction: Story = {
  args: {
    notification: sampleNotifications[2],
  },
  render: (args) => ({
    components: { Notification },
    props: Object.keys(args),
    data() {
      return {
        lastNavigatedUrl: null as string | null,
      };
    },
    methods: {
      handleDomClick(event: MouseEvent): void {
        const target = event.target as HTMLElement | null;
        const anchor = target?.closest('a');
        if (anchor) {
          // Prevent Storybook from navigating away when clicking the link.
          event.preventDefault();
        }
      },
      handleRemove(notification: types.Notification, url: string | null): void {
        (args as Record<string, (...params: unknown[]) => void>).onRemove?.(
          notification,
          url,
        );
        if (url) {
          this.lastNavigatedUrl = url;
        }
      },
    },
    template: `
      <div class="border rounded p-2" style="max-width: 480px;" @click="handleDomClick">
        <notification
          :notification="notification"
          :use-font-awesome-icons="useFontAwesomeIcons"
          @remove="handleRemove"
        />
        <div v-if="lastNavigatedUrl" class="px-4 pt-2 text-muted small">
          Intercepted navigation to: <code>{{ lastNavigatedUrl }}</code>
        </div>
      </div>
    `,
  }),
};
