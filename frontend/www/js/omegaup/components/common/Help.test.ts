import { shallowMount } from '@vue/test-utils';
import Vue, { ComponentOptions } from 'vue';
import helpConfig from '../../help.config';
import T from '../../lang';
import common_Help from './Help.vue';

describe('Help.vue', () => {
  it('Should render help header and resource cards', () => {
    const wrapper = shallowMount(common_Help as ComponentOptions<Vue>);

    expect(wrapper.find('.card-title').text()).toBe(T.omegaupTitleHelp);
    expect(wrapper.find('.lead').text()).toBe(T.helpWelcomeMessage);

    const links = wrapper.findAll('a.btn');
    expect(links).toHaveLength(helpConfig.length);

    const firstResource = helpConfig[0];
    expect(links.at(0).attributes('href')).toBe(firstResource.url);
    expect(links.at(0).attributes('target')).toBe(
      firstResource.external ? '_blank' : '_self',
    );
    expect(links.at(0).attributes('rel')).toBe(
      firstResource.external ? 'noopener noreferrer' : '',
    );
  });
});
