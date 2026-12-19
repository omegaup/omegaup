import { shallowMount } from '@vue/test-utils';
import Vue, { ComponentOptions } from 'vue';

import T from '../../lang';

import common_GroupAdmins from './GroupAdmins.vue';

const CommonGroupAdmins = common_GroupAdmins as ComponentOptions<Vue>;

describe('GroupAdmins.vue', () => {
  it('Should handle empty group admins list', () => {
    const wrapper = shallowMount(CommonGroupAdmins, {
      propsData: {
        groupAdmins: [],
      },
    });

    expect(wrapper.find('.empty-table-message').text()).toBe(
      T.courseEditGroupAdminsEmpty,
    );
  });

  it('Should handle group admins list with data', async () => {
    const wrapper = shallowMount(CommonGroupAdmins, {
      propsData: {
        groupAdmins: [
          { role: 'admin', alias: 'group-admin', name: 'group-admin' },
        ],
      },
    });
    expect(wrapper.find('table tbody').text()).toContain('admin');
    expect(wrapper.find('table tbody').text()).toContain('group-admin');
  });

  it('Should emit add-group-admin, remove-group-admin, and reset groupAlias on groupAdmins change', async () => {
    const wrapper = shallowMount(CommonGroupAdmins, {
      propsData: {
        groupAdmins: [
          { role: 'admin', alias: 'group-admin', name: 'group-admin' },
        ],
        searchResultGroups: [{ key: 'new-group', value: 'New Group' }],
      },
    });
    await wrapper.setData({
      groupAlias: { key: 'new-group', value: 'New Group' },
    });
    await wrapper.find('form').trigger('submit');
    expect(wrapper.emitted('add-group-admin')).toEqual([['new-group']]);

    await wrapper.find('button[type="button"]').trigger('click');
    expect(wrapper.emitted('remove-group-admin')).toEqual([['group-admin']]);

    await wrapper.setProps({
      groupAdmins: [
        { role: 'admin', alias: 'group-admin', name: 'group-admin' },
        { role: 'admin', alias: 'new-group', name: 'New Group' },
      ],
    });
    expect((wrapper.vm as Vue & { groupAlias: unknown }).groupAlias).toBeNull();
  });
});
