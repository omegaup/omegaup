import { mount } from '@vue/test-utils';
import type { ComponentOptions } from 'vue';
import type Vue from 'vue';

import type { types } from '../../api_types';
import RoleDetails from './RoleDetails.vue';

const admin_RoleDetails = RoleDetails as ComponentOptions<Vue>;

describe('RoleDetails.vue', () => {
  const role: types.RoleSummary = {
    role_id: 1,
    name: 'Admin',
    description: 'Platform administration',
    users_count: 8,
    groups_count: 1,
    permissions_count: 11,
  };

  const buildPermissions = (): types.RolePermission[] => {
    const permissions: types.RolePermission[] = [];
    for (let i = 1; i <= 2; i++) {
      permissions.push({
        permission_id: i,
        name: `/page-${i}/`,
        resource_type: 'entrypoint',
        description: `Page ${i}`,
      });
    }
    for (let i = 1; i <= 8; i++) {
      permissions.push({
        permission_id: 10 + i,
        name: `/api/thing/call${i}/`,
        resource_type: 'endpoint',
        description: `Call ${i}`,
      });
    }
    permissions.push({
      permission_id: 30,
      name: 'thing.field.do_it',
      resource_type: 'capability',
      description: 'Do it',
    });
    return permissions;
  };

  const mountDetails = () =>
    mount(admin_RoleDetails, {
      propsData: { role, permissions: buildPermissions() },
    });

  it('Should show the role and its counts', () => {
    const wrapper = mountDetails();

    expect(wrapper.find('[data-role-name]').text()).toBe('Admin');
    expect(wrapper.find('[data-stat-permissions]').text()).toBe('11');
    expect(wrapper.find('[data-stat-users]').text()).toBe('8');
    expect(wrapper.find('[data-stat-groups]').text()).toBe('1');
  });

  it('Should group the permissions by type', () => {
    const wrapper = mountDetails();

    expect(wrapper.findAll('[data-permission-group]').length).toBe(3);
    expect(
      wrapper
        .find('[data-permission-group="entrypoint"]')
        .findAll('[data-permission-row]').length,
    ).toBe(2);
  });

  it('Should preview long groups and expand them', async () => {
    const wrapper = mountDetails();
    const endpoints = () =>
      wrapper
        .find('[data-permission-group="endpoint"]')
        .findAll('[data-permission-row]');

    expect(endpoints().length).toBe(6);

    await wrapper.find('[data-show-more="endpoint"]').trigger('click');
    expect(endpoints().length).toBe(8);

    await wrapper.find('[data-show-more="endpoint"]').trigger('click');
    expect(endpoints().length).toBe(6);
  });

  it('Should filter permissions by name or description', async () => {
    const wrapper = mountDetails();

    await wrapper.find('[data-permission-filter]').setValue('call3');

    expect(wrapper.findAll('[data-permission-row]').length).toBe(1);
    expect(wrapper.findAll('[data-permission-group]').length).toBe(1);

    await wrapper.find('[data-permission-filter]').setValue('nothing here');
    expect(wrapper.findAll('[data-permission-row]').length).toBe(0);
  });

  it('Should filter permissions by type', async () => {
    const wrapper = mountDetails();

    await wrapper.find('[data-type-filter="entrypoint"]').trigger('click');

    expect(wrapper.findAll('[data-permission-group]').length).toBe(1);
    expect(wrapper.find('[data-permission-group="entrypoint"]').exists()).toBe(
      true,
    );
  });

  it('Should emit back', async () => {
    const wrapper = mountDetails();

    await wrapper.find('[data-role-back]').trigger('click');

    expect(wrapper.emitted('back')).toEqual([[]]);
  });

  it('Should show the number of assignments in its tab', () => {
    const wrapper = mountDetails();

    expect(wrapper.find('[data-tab="assignments"]').text()).toContain('9');
  });

  it('Should load the assignments only when their tab is opened', async () => {
    const wrapper = mountDetails();

    expect(wrapper.emitted('load-assignments')).toBeUndefined();
    expect(wrapper.find('[data-assignments-pagination]').exists()).toBe(false);

    await wrapper.find('[data-tab="assignments"]').trigger('click');

    expect(wrapper.find('[data-permission-filter]').exists()).toBe(false);
    expect(wrapper.emitted('load-assignments')).toEqual([
      [{ assignmentType: 'user', query: '', page: 1, pageSize: 20 }],
    ]);
  });

  it('Should list the assignments it receives', async () => {
    const wrapper = mount(admin_RoleDetails, {
      propsData: {
        role,
        permissions: buildPermissions(),
        assignments: [
          {
            acl_id: 10,
            name: 'alice',
            resource_type: 'Contest',
            resource_alias: 'contest-1',
          },
        ],
        assignmentsTotal: 1,
      },
    });

    await wrapper.find('[data-tab="assignments"]').trigger('click');

    const rows = wrapper.findAll('[data-assignment-row]');
    expect(rows.length).toBe(1);
    expect(rows.at(0).text()).toContain('alice');
    expect(rows.at(0).text()).toContain('contest-1');
  });

  it('Should go back to the permissions tab', async () => {
    const wrapper = mountDetails();

    await wrapper.find('[data-tab="assignments"]').trigger('click');
    await wrapper.find('[data-tab="permissions"]').trigger('click');

    expect(wrapper.find('[data-permission-filter]').exists()).toBe(true);
    expect(wrapper.find('[data-assignment-filter]').exists()).toBe(false);
  });
});
