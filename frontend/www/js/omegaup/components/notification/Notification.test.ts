import { mount } from '@vue/test-utils';
import type { ComponentOptions } from 'vue';
import type Vue from 'vue';

import notification_Notification from './Notification.vue';

describe('Notification.vue', () => {
  const Component = notification_Notification as ComponentOptions<Vue>;

  it('Should handle empty url in contents body', () => {
    const courseName = 'Curso de prueba';
    const wrapper = mount(Component, {
      propsData: {
        notification: {
          contents: {
            type: 'course-registration-rejected',
            body: {
              localizationString: 'notificationCourseRegistrationRejected',
              localizationParams: {
                courseName,
              },
              url: '',
              iconUrl: '/media/info.png',
            },
          },
          timestamp: new Date(),
        },
      },
    });

    expect(wrapper.find('button.close').text()).toBe('❌');
    expect(wrapper.text()).toEqual(expect.stringContaining(courseName));
  });

  it('Should handle click on notification with url', async () => {
    const testUrl = 'https://omegaup.com/arena/test';
    const notification = {
      contents: {
        type: 'general_notification',
        message: 'Notification with url',
        url: testUrl,
      },
      timestamp: new Date(),
    };
    const wrapper = mount(Component, {
      propsData: {
        notification,
      },
    });

    await wrapper.find('.notification-link').trigger('click');
    expect(wrapper.emitted('remove')).toBeTruthy();
    expect(wrapper.emitted('remove')?.[0]).toEqual([notification, testUrl]);
  });

  it.each([
    {
      name: 'body info icon',
      contents: {
        type: 'course-registration-rejected',
        body: {
          localizationString: 'notificationCourseRegistrationRejected',
          localizationParams: { courseName: 'Test Course' },
          url: '',
          iconUrl: '/media/info.png',
        },
      },
      expectedIcon: 'info-circle',
      expectedColorClass: 'text-info',
      expectedLegacySrc: '/media/info.png',
    },
    {
      name: 'demotion banned',
      contents: {
        type: 'demotion',
        status: 'banned',
        message: 'Problem banned',
      },
      expectedIcon: 'ban',
      expectedColorClass: 'text-danger',
      expectedLegacySrc: '/media/banned.svg',
    },
    {
      name: 'demotion warning',
      contents: {
        type: 'demotion',
        status: 'warning',
        message: 'Problem warning',
      },
      expectedIcon: 'exclamation-triangle',
      expectedColorClass: 'text-warning',
      expectedLegacySrc: '/media/warning.svg',
    },
    {
      name: 'general notification',
      contents: {
        type: 'general_notification',
        message: 'General message',
      },
      expectedIcon: 'envelope',
      expectedColorClass: 'text-secondary',
      expectedLegacySrc: '/media/email.svg',
    },
    {
      name: 'default fallback',
      contents: {
        type: 'unknown_type',
      },
      expectedIcon: 'info-circle',
      expectedColorClass: 'text-info',
      expectedLegacySrc: '/media/info.png',
    },
  ])(
    'Should render Font Awesome icon with semantic color for $name and support legacy mode',
    ({ contents, expectedIcon, expectedColorClass, expectedLegacySrc }) => {
      const wrapper = mount(Component, {
        propsData: {
          notification: {
            contents,
            timestamp: new Date(),
          },
        },
      });

      expect(wrapper.find('img').exists()).toBe(false);
      const iconWrapper = wrapper.find('.notification-icon');
      expect(iconWrapper.exists()).toBe(true);
      expect(iconWrapper.classes()).toContain(expectedColorClass);
      expect(iconWrapper.attributes('aria-hidden')).toBe('true');
      const svg = iconWrapper.find('svg');
      expect(svg.exists()).toBe(true);
      expect(svg.attributes('data-icon')).toBe(expectedIcon);

      const legacyWrapper = mount(Component, {
        propsData: {
          notification: {
            contents,
            timestamp: new Date(),
          },
          useFontAwesomeIcons: false,
        },
      });

      expect(legacyWrapper.find('.notification-icon').exists()).toBe(false);
      const img = legacyWrapper.find('img');
      expect(img.exists()).toBe(true);
      expect(img.attributes('src')).toBe(expectedLegacySrc);
      expect(img.attributes('aria-hidden')).toBe('true');
    },
  );

  it('Should keep img rendering for badge notifications', () => {
    const wrapper = mount(Component, {
      propsData: {
        notification: {
          contents: {
            type: 'badge',
            badge: '100Days',
          },
          timestamp: new Date(),
        },
      },
    });

    expect(wrapper.find('.notification-icon').exists()).toBe(false);
    const img = wrapper.find('img');
    expect(img.exists()).toBe(true);
    expect(img.attributes('src')).toBe('/media/dist/badges/100Days.svg');
    expect(img.attributes('aria-hidden')).toBe('true');
  });

  it('Should keep img rendering for custom body.iconUrl', () => {
    const customIconUrl = '/media/custom-notification-icon.png';
    const wrapper = mount(Component, {
      propsData: {
        notification: {
          contents: {
            type: 'custom-notification',
            body: {
              localizationString: 'notificationCourseRegistrationRejected',
              localizationParams: { courseName: 'Test Course' },
              url: '',
              iconUrl: customIconUrl,
            },
          },
          timestamp: new Date(),
        },
      },
    });

    expect(wrapper.find('.notification-icon').exists()).toBe(false);
    const img = wrapper.find('img');
    expect(img.exists()).toBe(true);
    expect(img.attributes('src')).toBe(customIconUrl);
    expect(img.attributes('aria-hidden')).toBe('true');
  });
});
