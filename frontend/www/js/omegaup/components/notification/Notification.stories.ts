import { Meta, StoryObj } from '@storybook/vue';
import Notification from './Notification.vue';

const sampleNotifications = [
  {
    label: 'Demotion (Banned)',
    notification: {
      notification_id: 1,
      contents: {
        type: 'demotion',
        status: 'banned',
        message: 'Your problem "example-problem" has been banned.',
      },
      timestamp: new Date('2026-01-15T12:00:00Z'),
    },
  },
  {
    label: 'Demotion (Warning)',
    notification: {
      notification_id: 2,
      contents: {
        type: 'demotion',
        status: 'warning',
        message: 'Your problem "example-problem" received a warning.',
      },
      timestamp: new Date('2026-01-15T12:05:00Z'),
    },
  },
  {
    label: 'General Notification',
    notification: {
      notification_id: 3,
      contents: {
        type: 'general_notification',
        message: 'Welcome to the new contest season on omegaUp!',
        url: 'https://omegaup.com/',
      },
      timestamp: new Date('2026-01-15T12:10:00Z'),
    },
  },
  {
    label: 'Informational (body.iconUrl)',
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
  {
    label: 'Default Fallback',
    notification: {
      notification_id: 5,
      contents: {
        type: 'unknown_type',
      },
      timestamp: new Date('2026-01-15T12:20:00Z'),
    },
  },
  {
    label: 'Badge Notification',
    notification: {
      notification_id: 6,
      contents: {
        type: 'badge',
        badge: '100solvedProblems',
      },
      timestamp: new Date('2026-01-15T12:25:00Z'),
    },
  },
  {
    label: 'Custom Image (body.iconUrl)',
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
];

const meta: Meta<typeof Notification> = {
  component: Notification,
  title: 'Components/Notification/Notification',
  argTypes: {
    useFontAwesomeIcons: {
      control: 'boolean',
      description:
        'Use Font Awesome icons for generic notification types instead of legacy images',
    },
  },
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    notification: sampleNotifications[0].notification,
    useFontAwesomeIcons: true,
  },
};

export const SideBySideComparison: Story = {
  render: () => ({
    components: { Notification },
    data() {
      return {
        items: sampleNotifications,
      };
    },
    template: `
      <div class="container-fluid py-3">
        <div class="row">
          <div class="col-12 col-md-6 mb-4">
            <h5 class="px-4 mb-2">Legacy Icons (useFontAwesomeIcons = false)</h5>
            <div class="border rounded py-2">
              <div v-for="item in items" :key="'legacy-' + item.notification.notification_id">
                <small class="text-muted px-4">{{ item.label }}</small>
                <notification
                  :notification="item.notification"
                  :use-font-awesome-icons="false"
                />
              </div>
            </div>
          </div>
          <div class="col-12 col-md-6 mb-4">
            <h5 class="px-4 mb-2">Font Awesome Icons (useFontAwesomeIcons = true)</h5>
            <div class="border rounded py-2">
              <div v-for="item in items" :key="'fa-' + item.notification.notification_id">
                <small class="text-muted px-4">{{ item.label }}</small>
                <notification
                  :notification="item.notification"
                  :use-font-awesome-icons="true"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    `,
  }),
};

export const MobileLongMessages: Story = {
  args: {
    useFontAwesomeIcons: true,
  },
  render: (args) => ({
    components: { Notification },
    props: Object.keys(args),
    data() {
      return {
        longNotifications: [
          {
            notification_id: 101,
            contents: {
              type: 'demotion',
              status: 'banned',
              message:
                'This is a very long notification message with an unbroken URL https://omegaup.com/arena/problem/very_long_problem_alias_name_that_should_wrap_cleanly_on_mobile_viewports/ to verify wrapping behavior.',
            },
            timestamp: new Date('2026-01-15T12:00:00Z'),
          },
          {
            notification_id: 102,
            contents: {
              type: 'general_notification',
              message:
                'Reminder: Please review the updated contest rules and problem guidelines before the upcoming regional qualifier starts.',
              url: 'https://omegaup.com/arena/',
            },
            timestamp: new Date('2026-01-15T12:05:00Z'),
          },
          {
            notification_id: 103,
            contents: {
              type: 'badge',
              badge: '100solvedProblems',
            },
            timestamp: new Date('2026-01-15T12:10:00Z'),
          },
        ],
      };
    },
    template: `
      <div class="border rounded py-2" style="max-width: 340px;">
        <notification
          v-for="n in longNotifications"
          :key="n.notification_id"
          :notification="n"
          :use-font-awesome-icons="useFontAwesomeIcons"
        />
      </div>
    `,
  }),
};
