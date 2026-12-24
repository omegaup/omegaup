import { mount } from '@vue/test-utils';
import type { ComponentOptions } from 'vue';
import type Vue from 'vue';

import type { types } from '../../api_types';
import RoleAssignments from './RoleAssignments.vue';

const admin_RoleAssignments = RoleAssignments as ComponentOptions<Vue>;

describe('RoleAssignments.vue', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  const assignments: types.RoleAssignment[] = [
    {
      acl_id: 10,
      name: 'alice',
      resource_type: 'Contest',
      resource_alias: 'contest-1',
    },
    {
      acl_id: 11,
      name: 'alice',
      resource_type: 'Course',
      resource_alias: 'course-1',
    },
    { acl_id: 12, name: 'bob', resource_type: 'Problem' },
  ];

  const mountAssignments = (propsData = {}) =>
    mount(admin_RoleAssignments, {
      propsData: {
        usersCount: 8,
        groupsCount: 1,
        assignments,
        totalRows: 3,
        loading: false,
        ...propsData,
      },
    });

  it('Should ask for the first page of users when it is created', () => {
    const wrapper = mountAssignments();

    expect(wrapper.emitted('load')).toEqual([
      [{ assignmentType: 'user', query: '', page: 1, pageSize: 20 }],
    ]);
  });

  it('Should show the counts and one row per assignment', () => {
    const wrapper = mountAssignments();

    expect(wrapper.find('[data-assignment-type="user"]').text()).toContain('8');
    expect(wrapper.find('[data-assignment-type="group"]').text()).toContain(
      '1',
    );
    const rows = wrapper.findAll('[data-assignment-row]');
    expect(rows.length).toBe(3);
    expect(rows.at(0).text()).toContain('alice');
    expect(rows.at(0).text()).toContain('contest-1');
    expect(rows.at(2).text()).toContain('—');
  });

  it('Should ask for the groups from the first page when switching', async () => {
    const wrapper = mountAssignments();

    await wrapper.find('[data-assignment-type="group"]').trigger('click');

    expect(wrapper.emitted('load')?.[1]).toEqual([
      { assignmentType: 'group', query: '', page: 1, pageSize: 20 },
    ]);
  });

  it('Should wait before searching and send the trimmed prefix', async () => {
    jest.useFakeTimers();
    const wrapper = mountAssignments();

    await wrapper.find('[data-assignment-filter]').setValue('  ali ');
    expect(wrapper.emitted('load')?.length).toBe(1);

    jest.advanceTimersByTime(300);
    expect(wrapper.emitted('load')?.[1]).toEqual([
      { assignmentType: 'user', query: 'ali', page: 1, pageSize: 20 },
    ]);
  });

  it('Should move between pages and disable the buttons at the ends', async () => {
    const wrapper = mountAssignments({ totalRows: 45 });

    expect(
      wrapper.find('[data-assignments-prev]').attributes('disabled'),
    ).toBeDefined();

    await wrapper.find('[data-assignments-next]').trigger('click');
    expect(wrapper.emitted('load')?.[1]).toEqual([
      { assignmentType: 'user', query: '', page: 2, pageSize: 20 },
    ]);

    await wrapper.find('[data-assignments-next]').trigger('click');
    expect(wrapper.emitted('load')?.[2]).toEqual([
      { assignmentType: 'user', query: '', page: 3, pageSize: 20 },
    ]);
    expect(
      wrapper.find('[data-assignments-next]').attributes('disabled'),
    ).toBeDefined();
  });

  it('Should go back to the first page when the page size changes', async () => {
    const wrapper = mountAssignments({ totalRows: 120 });
    await wrapper.find('[data-assignments-next]').trigger('click');

    const select = wrapper.find('[data-assignments-page-size]');
    (select.element as HTMLSelectElement).value = '50';
    await select.trigger('change');

    expect(wrapper.emitted('load')?.[2]).toEqual([
      { assignmentType: 'user', query: '', page: 1, pageSize: 50 },
    ]);
  });

  it('Should show the loading state instead of the table', () => {
    const wrapper = mountAssignments({ loading: true });

    expect(wrapper.find('[data-assignments-loading]').exists()).toBe(true);
    expect(wrapper.findAll('[data-assignment-row]').length).toBe(0);
  });

  it('Should show an empty state without pagination', () => {
    const wrapper = mountAssignments({ assignments: [], totalRows: 0 });

    expect(wrapper.find('[data-assignments-empty]').exists()).toBe(true);
    expect(wrapper.find('[data-assignments-pagination]').exists()).toBe(false);
  });
});
