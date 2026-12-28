import { mount } from '@vue/test-utils';
import type { ComponentOptions } from 'vue';
import type Vue from 'vue';

import T from '../../lang';
import notification_Notification from './Notification.vue';
import notification_List from './List.vue';
import { MarkAllAsReadInteraction } from './Notification.stories';

describe('Notification.vue', () => {
  const Component = notification_Notification as ComponentOptions<Vue>;
  const ListComponent = notification_List as ComponentOptions<Vue>;

  it('Should handle empty url in contents body and render Font Awesome close icon', () => {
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

    const closeButton = wrapper.find('button.close');
    expect(closeButton.attributes('aria-label')).toBe(T.wordsClose);
    expect(closeButton.attributes('title')).toBe(T.wordsClose);
    const closeIcon = closeButton.find('svg');
    expect(closeIcon.exists()).toBe(true);
    expect(closeIcon.attributes('data-icon')).toBe('times');
    expect(wrapper.text()).toEqual(expect.stringContaining(courseName));
  });

  it('Should emit remove with null url when close button is clicked in both modes', async () => {
    const notification = {
      contents: {
        type: 'general_notification',
        message: 'Dismissible notification',
      },
      timestamp: new Date(),
    };

    const wrapper = mount(Component, {
      propsData: { notification },
    });
    expect(wrapper.find('button.close svg').attributes('data-icon')).toBe(
      'times',
    );
    await wrapper.find('button.close').trigger('click');
    expect(wrapper.emitted('remove')?.[0]).toEqual([notification, null]);

    const legacyWrapper = mount(Component, {
      propsData: {
        notification,
        useFontAwesomeIcons: false,
      },
    });
    expect(legacyWrapper.find('button.close').text()).toBe('❌');
    await legacyWrapper.find('button.close').trigger('click');
    expect(legacyWrapper.emitted('remove')?.[0]).toEqual([notification, null]);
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
  it('Should link demotion notifications to the problem', async () => {
    const problemUrl = '/arena/problem/test-problem/';
    const notification = {
      contents: {
        type: 'demotion',
        status: 'banned',
        message: 'Problem banned',
        url: problemUrl,
      },
      timestamp: new Date(),
    };
    const wrapper = mount(Component, {
      propsData: {
        notification,
      },
    });

    await wrapper.find('.notification-link').trigger('click');
    expect(wrapper.emitted('remove')?.[0]).toEqual([notification, problemUrl]);
  });

  it('Should keep old demotion notifications without url working', async () => {
    const notification = {
      contents: {
        type: 'demotion',
        status: 'warning',
        message: 'Problem warning',
      },
      timestamp: new Date(),
    };
    const wrapper = mount(Component, {
      propsData: {
        notification,
      },
    });

    expect(wrapper.find('.notification-link').exists()).toBe(false);
    await wrapper.find('.notification-content').trigger('click');
    expect(wrapper.emitted('remove')).toBeUndefined();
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

  it('Should support mark all as read and single dismiss in NotificationList', async () => {
    const notifications = [
      {
        notification_id: 1,
        contents: {
          type: 'general_notification',
          message: 'First notification',
        },
        timestamp: new Date(),
      },
      {
        notification_id: 2,
        contents: {
          type: 'demotion',
          status: 'warning',
          message: 'Second notification',
        },
        timestamp: new Date(),
      },
    ];

    const wrapper = mount(ListComponent, {
      propsData: {
        notifications,
      },
    });

    const toggle = wrapper.find('a.notification-toggle');
    expect(toggle.exists()).toBe(true);
    expect(toggle.find('svg').attributes('data-icon')).toBe('bell');
    const badge = wrapper.find('.count-badge');
    expect(badge.attributes('style') ?? '').not.toContain('display: none');
    expect(badge.text()).toBe('2');
    expect(wrapper.findAll('[data-notification-list]')).toHaveLength(2);

    await wrapper.find('button.close').trigger('click');
    expect(wrapper.emitted('read')?.[0]).toEqual([[notifications[0]], null]);

    await wrapper.find('a.dropdown-item').trigger('click');
    expect(wrapper.emitted('read')?.[1]).toEqual([notifications, null]);

    await wrapper.setProps({ notifications: [] });
    expect(wrapper.find('.count-badge').attributes('style')).toContain(
      'display: none',
    );
    expect(wrapper.find('.notification-dropdown').text()).toContain(
      T.notificationsNoNewNotifications,
    );
  });

  it('Should support opening, closing, mark all as read, link click, and reset in MarkAllAsReadInteraction story', async () => {
    const onRead = jest.fn();
    const storyComponent = MarkAllAsReadInteraction.render?.(
      { onRead } as Record<string, unknown>,
      {} as never,
    ) as ComponentOptions<Vue>;
    const wrapper = mount(storyComponent);

    const toggle = wrapper.find('a.notification-toggle');
    const menu = wrapper.find('.dropdown-menu');

    // Initially closed with 3 unread notifications.
    expect(menu.classes()).not.toContain('show');
    expect(toggle.attributes('aria-expanded')).toBe('false');
    expect(wrapper.find('.count-badge').text()).toBe('3');
    expect(wrapper.findAll('[data-notification-list]')).toHaveLength(3);

    // Clicking the bell opens the dropdown without navigating.
    const openEvent = new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
    });
    toggle.element.dispatchEvent(openEvent);
    await wrapper.vm.$nextTick();
    expect(openEvent.defaultPrevented).toBe(true);
    expect(menu.classes()).toContain('show');
    expect(toggle.attributes('aria-expanded')).toBe('true');

    // Clicking the bell again closes the dropdown.
    await toggle.trigger('click');
    expect(menu.classes()).not.toContain('show');
    expect(toggle.attributes('aria-expanded')).toBe('false');

    // Re-open and click "Mark all as read".
    await toggle.trigger('click');
    const markAllLink = wrapper.find('a.dropdown-item');
    const markAllEvent = new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
    });
    markAllLink.element.dispatchEvent(markAllEvent);
    await wrapper.vm.$nextTick();
    expect(markAllEvent.defaultPrevented).toBe(true);
    expect(onRead).toHaveBeenCalledTimes(1);
    expect(onRead.mock.calls[0][0]).toHaveLength(3);
    expect(onRead.mock.calls[0][1]).toBeNull();
    expect(wrapper.find('.count-badge').attributes('style')).toContain(
      'display: none',
    );
    expect(wrapper.findAll('[data-notification-list]')).toHaveLength(0);

    // Reset restores notifications and keeps dropdown open for repeat testing.
    await wrapper.find('button.btn-outline-primary').trigger('click');
    expect(wrapper.findAll('[data-notification-list]')).toHaveLength(3);
    expect(wrapper.find('.count-badge').text()).toBe('3');
    expect(menu.classes()).toContain('show');

    // Clicking a notification link prevents navigation and invokes onRead with URL.
    const link = wrapper.find('a[href="https://omegaup.com/"]');
    const linkEvent = new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
    });
    link.element.dispatchEvent(linkEvent);
    await wrapper.vm.$nextTick();
    expect(linkEvent.defaultPrevented).toBe(true);
    expect(onRead).toHaveBeenCalledTimes(2);
    expect(onRead.mock.calls[1][1]).toBe('https://omegaup.com/');
  });
});
