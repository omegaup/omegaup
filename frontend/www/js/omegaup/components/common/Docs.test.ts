import { mount } from '@vue/test-utils';
import Vue, { ComponentOptions } from 'vue';
import T from '../../lang';
import common_Docs from './Docs.vue';

describe('Docs.vue', () => {
  it('Should render documentation categories and links', () => {
    const wrapper = mount(common_Docs as ComponentOptions<Vue>, {
      propsData: {
        docs: {
          pdf: [{ name: 'Manual PDF', url: 'https://example.com/manual.pdf' }],
          md: [{ name: 'Guide MD', url: 'https://example.com/guide.md' }],
          other: [{ name: 'Archive', url: 'https://example.com/archive.zip' }],
        },
      },
    });

    expect(wrapper.find('.card-title').text()).toBe(T.userDocsDocumentation);
    const links = wrapper.findAll('a');
    expect(links).toHaveLength(3);
    expect(links.at(0).attributes('href')).toBe(
      'https://example.com/manual.pdf',
    );
    expect(links.at(0).text()).toBe('Manual PDF');
    expect(links.at(1).attributes('href')).toBe('https://example.com/guide.md');
    expect(links.at(2).attributes('href')).toBe(
      'https://example.com/archive.zip',
    );

    const icons = wrapper.findAll('svg');
    expect(icons).toHaveLength(3);
    expect(icons.at(0).attributes('data-icon')).toBe('file-pdf');
    expect(icons.at(1).attributes('data-icon')).toBe('file');
    expect(icons.at(2).attributes('data-icon')).toBe('folder');
  });
});
