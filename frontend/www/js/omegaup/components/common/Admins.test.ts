import { shallowMount } from '@vue/test-utils';
import Vue, { ComponentOptions } from 'vue';

import T from '../../lang';

import common_Admins from './Admins.vue';

const CommonAdmins = common_Admins as ComponentOptions<Vue>;

describe('Admins.vue', () => {
  it('Should handle empty admins list', () => {
    const wrapper = shallowMount(CommonAdmins, {
      propsData: {
        admins: [],
      },
    });
    expect(wrapper.find('.empty-table-message').text()).toBe(
      T.courseEditAdminsEmpty,
    );
  });

  it('Should handle admins list with data', async () => {
    const wrapper = shallowMount(CommonAdmins, {
      propsData: {
        admins: [
          { role: 'owner', user_id: 1, username: 'admin-username' },
          { role: 'site-admin', user_id: 2, username: 'site-admin-username' },
          { role: 'admin', user_id: 3, username: 'user-username' },
        ],
      },
    });
    expect(wrapper.find('table tbody').text()).toContain('owner');
    await wrapper.find('input[name="toggle-site-admins"]').setChecked(true);
    expect(wrapper.find('table tbody').text()).toContain('site-admin');
  });

  it('Should emit add-admin, remove-admin, and reset username on admins change', async () => {
    const wrapper = shallowMount(CommonAdmins, {
      propsData: {
        admins: [{ role: 'admin', user_id: 3, username: 'user-username' }],
        searchResultUsers: [{ key: 'new-admin', value: 'new-admin' }],
      },
    });
    await wrapper.setData({
      username: { key: 'new-admin', value: 'new-admin' },
    });
    await wrapper.find('form').trigger('submit');
    expect(wrapper.emitted('add-admin')).toEqual([['new-admin']]);

    await wrapper.find('button[type="button"]').trigger('click');
    expect(wrapper.emitted('remove-admin')).toEqual([['user-username']]);

    await wrapper.setProps({
      admins: [
        { role: 'admin', user_id: 3, username: 'user-username' },
        { role: 'admin', user_id: 4, username: 'new-admin' },
      ],
    });
    expect((wrapper.vm as Vue & { username: unknown }).username).toBeNull();
  });
});
