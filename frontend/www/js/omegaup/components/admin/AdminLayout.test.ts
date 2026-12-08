import { mount } from '@vue/test-utils';

import admin_AdminLayout from './AdminLayout.vue';
import { AccessLevel, AvailableModules } from '../../admin/operations_modules';

describe('AdminLayout.vue', () => {
  beforeEach(() => {
    window.matchMedia = jest.fn().mockReturnValue({ matches: true });
  });

  const getHrefs = (wrapper: ReturnType<typeof mount>): string[] =>
    wrapper
      .findAll('a.admin-dashboard-sidebar__item')
      .wrappers.map((link) => link.attributes('href') as string);

  it('Should show every section to admins', () => {
    const wrapper = mount(admin_AdminLayout, {
      propsData: { accessLevel: AccessLevel.Admin },
    });

    expect(getHrefs(wrapper)).toEqual([
      '#home',
      '#settings',
      '/admin/roles/',
      '/admin/user/',
      '/admin/crons/',
      '/admin/support/',
    ]);
  });

  it('Should hide the crons section from support users', () => {
    const wrapper = mount(admin_AdminLayout, {
      propsData: { accessLevel: AccessLevel.Support },
    });

    expect(getHrefs(wrapper)).toEqual([
      '#home',
      '#settings',
      '/admin/roles/',
      '/admin/user/',
      '/admin/support/',
    ]);
  });

  it('Should highlight only the selected section', () => {
    const wrapper = mount(admin_AdminLayout, {
      propsData: {
        accessLevel: AccessLevel.Admin,
        selectedModule: AvailableModules.Settings,
      },
    });

    const settingsLink = wrapper.find('a[href="#settings"]');
    expect(settingsLink.classes()).toContain(
      'admin-dashboard-sidebar__item--active',
    );
    expect(settingsLink.attributes('aria-current')).toBe('page');
    expect(wrapper.find('a[href="#home"]').classes()).not.toContain(
      'admin-dashboard-sidebar__item--active',
    );
  });

  it('Should highlight the roles section by path outside the dashboard', () => {
    const wrapper = mount(admin_AdminLayout, {
      propsData: {
        accessLevel: AccessLevel.Support,
        activePath: '/admin/roles/',
        inDashboard: false,
      },
    });

    expect(wrapper.find('a[href="/admin/roles/"]').classes()).toContain(
      'admin-dashboard-sidebar__item--active',
    );
    expect(
      wrapper.find('a[href="/admin/operations/#home"]').classes(),
    ).not.toContain('admin-dashboard-sidebar__item--active');
  });

  it('Should point the dashboard sections to the operations page outside the dashboard', () => {
    const wrapper = mount(admin_AdminLayout, {
      propsData: {
        accessLevel: AccessLevel.Support,
        activePath: '/admin/roles/',
        inDashboard: false,
      },
    });

    expect(getHrefs(wrapper)).toEqual([
      '/admin/operations/#home',
      '/admin/operations/#settings',
      '/admin/roles/',
      '/admin/user/',
      '/admin/support/',
    ]);
  });
});
