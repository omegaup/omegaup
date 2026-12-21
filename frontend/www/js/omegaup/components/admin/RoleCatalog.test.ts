import { mount } from '@vue/test-utils';
import type { ComponentOptions } from 'vue';
import type Vue from 'vue';

import type { types } from '../../api_types';
import RoleCatalog from './RoleCatalog.vue';
import { AccessLevel } from '../../admin/operations_modules';

const admin_RoleCatalog = RoleCatalog as ComponentOptions<Vue>;

describe('RoleCatalog.vue', () => {
  beforeEach(() => {
    window.matchMedia = jest.fn().mockReturnValue({ matches: true });
  });

  const roles: types.RoleSummary[] = [
    {
      role_id: 1,
      name: 'Admin',
      description: 'Platform administration',
      users_count: 8,
      groups_count: 1,
      permissions_count: 32,
    },
    {
      role_id: 2,
      name: 'Support',
      description: 'Support team',
      users_count: 3,
      groups_count: 0,
      permissions_count: 29,
    },
    {
      role_id: 3,
      name: 'Contestant',
      description: 'Contest participant',
      users_count: 0,
      groups_count: 0,
      permissions_count: 0,
    },
  ];

  const mountCatalog = () =>
    mount(admin_RoleCatalog, {
      propsData: { accessLevel: AccessLevel.Admin, roles },
    });

  it('Should list every role with its counts', () => {
    const wrapper = mountCatalog();

    const rows = wrapper.findAll('[data-role-row]');
    expect(rows.length).toBe(3);
    expect(rows.at(0).text()).toContain('Admin');
    expect(rows.at(0).text()).toContain('32');
    expect(wrapper.find('[data-roles-count]').text()).toContain('3');
  });

  it('Should filter roles by name or description', async () => {
    const wrapper = mountCatalog();
    const input = wrapper.find('[data-role-filter]');

    await input.setValue('support');
    expect(wrapper.findAll('[data-role-row]').length).toBe(1);
    expect(wrapper.find('[data-role-row]').text()).toContain('Support');

    await input.setValue('participant');
    expect(wrapper.findAll('[data-role-row]').length).toBe(1);
    expect(wrapper.find('[data-role-row]').text()).toContain('Contestant');
  });

  it('Should show an empty state when no role matches', async () => {
    const wrapper = mountCatalog();

    await wrapper.find('[data-role-filter]').setValue('does-not-exist');

    expect(wrapper.findAll('[data-role-row]').length).toBe(0);
    expect(wrapper.text()).toContain('0');
  });

  it('Should emit select-role with the name of the role', async () => {
    const wrapper = mountCatalog();

    await wrapper.findAll('[data-role-details]').at(1).trigger('click');

    expect(wrapper.emitted('select-role')).toEqual([['Support']]);
  });

  it('Should disable the details button for roles without permissions', async () => {
    const wrapper = mountCatalog();

    const buttons = wrapper.findAll('[data-role-details]');
    expect(buttons.at(0).attributes('disabled')).toBeUndefined();
    expect(buttons.at(2).attributes('disabled')).toBe('disabled');

    await buttons.at(2).trigger('click');
    expect(wrapper.emitted('select-role')).toBeUndefined();
  });

  it('Should show the details of the selected role', () => {
    const wrapper = mount(admin_RoleCatalog, {
      propsData: {
        accessLevel: AccessLevel.Admin,
        roles,
        selectedRole: 'Admin',
        details: { role: roles[0], permissions: [] },
      },
    });

    expect(wrapper.find('[data-role-name]').text()).toBe('Admin');
    expect(wrapper.findAll('[data-role-row]').length).toBe(0);
  });

  it('Should show a loading state while the details are fetched', () => {
    const wrapper = mount(admin_RoleCatalog, {
      propsData: {
        accessLevel: AccessLevel.Admin,
        roles,
        selectedRole: 'Admin',
        detailsLoading: true,
      },
    });

    expect(wrapper.find('[data-details-loading]').exists()).toBe(true);
  });

  it('Should emit clear-role when going back from the details', async () => {
    const wrapper = mount(admin_RoleCatalog, {
      propsData: {
        accessLevel: AccessLevel.Admin,
        roles,
        selectedRole: 'Admin',
        details: { role: roles[0], permissions: [] },
      },
    });

    await wrapper.find('[data-role-back]').trigger('click');

    expect(wrapper.emitted('clear-role')).toEqual([[]]);
  });
});
