import { mount } from '@vue/test-utils';
import * as ui from '../../ui';
import T from '../../lang';
import ProblemMarkdown from './ProblemMarkdown.vue';

describe('problem/ProblemMarkdown.vue', () => {
  it('renders simple markdown with MathJax and template', async () => {
    const wrapper = mount(ProblemMarkdown, {
      propsData: {
        markdown: '$a^2 + b^2 = c^2$\n\n{{output-only:download}}',
      },
    });

    await wrapper.vm.$nextTick();

    // Confirm MathJax content appears
    expect(wrapper.text()).toContain('$a^2 + b^2 = c^2$');

    // Confirm template was mounted
    expect(wrapper.find('.output-only-download').exists()).toBe(true);
  });

  it('renders libinteractive template properly', async () => {
    const wrapper = mount(ProblemMarkdown, {
      propsData: {
        markdown: '{{libinteractive:download}}',
      },
    });

    await wrapper.vm.$nextTick();

    expect(wrapper.find('.libinteractive-download').exists()).toBe(true);
  });

  it('cleans up templates on markdown change', async () => {
    const wrapper = mount(ProblemMarkdown, {
      propsData: {
        markdown: '{{output-only:download}}',
      },
    });

    await wrapper.vm.$nextTick();
    expect(wrapper.find('.output-only-download').exists()).toBe(true);

    await wrapper.setProps({ markdown: 'Plain content' });
    await wrapper.vm.$nextTick();

    expect(wrapper.find('.output-only-download').exists()).toBe(false);
  });
});

describe('problem statement clipboard buttons', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it('copies each literal input and output independently, including after a re-render', async () => {
    const copy = jest.spyOn(ui, 'copyToClipboard').mockResolvedValue(true);
    const values = ['\n  a\tb  \n \n<&>  ', '0', 'x\n\n', '  '];
    const markdown = [
      '||input',
      values[0],
      '||output',
      values[1],
      '||description',
      'First',
      '||input',
      values[2],
      '||output',
      values[3],
      '||end',
    ].join('\n');
    const wrapper = mount(ProblemMarkdown, { propsData: { markdown } });
    const buttons = wrapper.findAll('button.clipboard');
    expect(buttons.length).toBe(4);
    for (const [i, value] of values.entries()) {
      const button = buttons.at(i);
      expect(button.attributes('type')).toBe('button');
      expect(button.attributes('aria-label')).toBe(T.wordsCopyToClipboard);
      expect(button.attributes('title')).toBe(T.wordsCopyToClipboard);
      await button.trigger('click');
      expect(copy).toHaveBeenLastCalledWith(value);
    }
    await wrapper.setProps({
      markdown: '||input\n||output\nnew\n||end\n\n' + '~~~\n  code\n~~~',
    });
    const updated = wrapper.findAll('button.clipboard');
    expect(updated.length).toBe(2);
    await updated.at(0).trigger('click');
    expect(copy).toHaveBeenLastCalledWith('new');
    await updated.at(1).trigger('click');
    expect(copy).toHaveBeenLastCalledWith('  code\n');
    wrapper.destroy();
  });

  it('preserves whitespace from example files and skips an empty output', async () => {
    const copy = jest.spyOn(ui, 'copyToClipboard').mockResolvedValue(true);
    const value = '\tfirst  \n\nlast  \n';
    const wrapper = mount(ProblemMarkdown, {
      propsData: {
        markdown: '||examplefile\none\n||end',
        problemSettings: { cases: { one: { in: value, out: '' } } },
      },
    });
    const buttons = wrapper.findAll('button.clipboard');
    expect(buttons.length).toBe(1);
    await buttons.at(0).trigger('click');
    expect(copy).toHaveBeenCalledWith(value);
    wrapper.destroy();
  });

  it('temporarily shows a check and announces success for the copied sample', async () => {
    jest.useFakeTimers();
    const copy = jest
      .spyOn(ui, 'copyToClipboard')
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(true);
    const wrapper = mount(ProblemMarkdown, {
      propsData: { markdown: '||input\n1\n||output\n2\n||end' },
    });
    const buttons = wrapper.findAll('button.clipboard');
    const statuses = wrapper.findAll('.sr-only[role="status"]');
    expect(statuses.length).toBe(2);
    const iconName = (index: number) =>
      buttons.at(index).get('svg').attributes('data-icon');
    await buttons.at(0).trigger('click');
    expect(iconName(0)).toBe('copy');
    expect(statuses.at(0).text()).toBe('');
    await buttons.at(1).trigger('click');
    expect(copy.mock.calls).toEqual([['1'], ['2']]);
    await Promise.resolve();
    expect(iconName(1)).toBe('check');
    expect(buttons.at(1).text()).toBe('');
    expect(statuses.at(1).text()).toBe(T.wordsCopiedToClipboard);
    expect(iconName(0)).toBe('copy');
    expect(statuses.at(0).text()).toBe('');
    jest.advanceTimersByTime(1500);
    expect(iconName(1)).toBe('copy');
    expect(statuses.at(1).text()).toBe('');
    wrapper.destroy();
  });
});
