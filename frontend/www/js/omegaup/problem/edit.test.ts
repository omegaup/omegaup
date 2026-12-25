import { createWrapper, Wrapper } from '@vue/test-utils';
import Vue from 'vue';
import * as api from '../api';
import * as ui from '../ui';
import T from '../lang';
import Tags from '../components/problem/Tags.vue';
import { mountProblemEdit } from './edit';

describe('editing problem tags', () => {
  let wrapper: Wrapper<Vue>;
  const original = 'problemTagArrays';
  const replacement = 'problemTagStrings';
  const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

  function openTags(languages = 'py3') {
    window.history.replaceState(null, '', '#tags');
    document.body.innerHTML = '<div id="main-container"></div>';
    wrapper = createWrapper(
      mountProblemEdit({
        alias: 'problem',
        title: 'Problem',
        admins: [],
        groupAdmins: [],
        allowUserAddTags: false,
        emailClarifications: false,
        extraWallTime: 0,
        inputLimit: 10240,
        log: [],
        memoryLimit: 32768,
        outputLimit: 10240,
        overallWallTimeLimit: 1000,
        showDiff: 'none',
        source: 'omegaUp',
        statement: { language: 'es', markdown: '', images: {}, sources: {} },
        statusSuccess: false,
        timeLimit: 1000,
        validLanguages: {},
        validator: 'token',
        validatorTimeLimit: 1000,
        validatorTypes: {},
        visibility: 0,
        visibilityStatuses: {},
        languages,
        publicTags: [original, replacement],
        selectedPublicTags: [original],
        selectedPrivateTags: [],
        levelTags: [],
        problemLevel: 'problemLevelBasicKarel',
      }),
    );
    return wrapper.findComponent(Tags);
  }

  beforeEach(() => {
    jest.spyOn(api.Problem, 'addTag').mockResolvedValue({ name: replacement });
    jest.spyOn(api.Problem, 'removeTag').mockResolvedValue({});
    jest.spyOn(ui, 'success').mockImplementation(() => {});
    jest.spyOn(ui, 'apiError').mockImplementation(() => {});
  });

  afterEach(() => {
    wrapper.destroy();
    document.body.innerHTML = '';
    window.history.replaceState(null, '', '/');
    jest.restoreAllMocks();
  });

  it('saves a replacement before removing the last public tag', async () => {
    const tags = openTags();
    await tags.find('tbody button').trigger('click');
    expect(tags.props('selectedPublicTags')).toEqual([]);
    expect(tags.text()).toContain(T.problemEditTagPublicRequired);
    expect(api.Problem.removeTag).not.toHaveBeenCalled();

    tags.vm.$emit('emit-add-tag', 'problem', replacement, true);
    expect(api.Problem.addTag).toHaveBeenCalledWith({
      problem_alias: 'problem',
      name: replacement,
      public: true,
    });
    expect(api.Problem.removeTag).not.toHaveBeenCalled();
    await flush();
    expect(api.Problem.removeTag).toHaveBeenCalledWith({
      problem_alias: 'problem',
      name: original,
    });
    expect(tags.props('selectedPublicTags')).toEqual([replacement]);
  });

  it('restores the same tag without writing to the server', async () => {
    const tags = openTags();
    await tags.find('tbody button').trigger('click');
    tags.vm.$emit('emit-add-tag', 'problem', original, true);
    await flush();
    expect(api.Problem.addTag).not.toHaveBeenCalled();
    expect(api.Problem.removeTag).not.toHaveBeenCalled();
    expect(tags.props('selectedPublicTags')).toEqual([original]);
  });

  it('keeps the original tag when adding the replacement fails', async () => {
    jest.spyOn(api.Problem, 'addTag').mockRejectedValueOnce(new Error());
    const tags = openTags();
    await tags.find('tbody button').trigger('click');
    tags.vm.$emit('emit-add-tag', 'problem', replacement, true);
    await flush();
    expect(ui.apiError).toHaveBeenCalled();
    expect(api.Problem.removeTag).not.toHaveBeenCalled();
    expect(tags.props('selectedPublicTags')).toEqual([original]);
  });

  it('shows both tags if the server cannot remove the original', async () => {
    jest.spyOn(api.Problem, 'removeTag').mockRejectedValueOnce(new Error());
    const tags = openTags();
    await tags.find('tbody button').trigger('click');
    tags.vm.$emit('emit-add-tag', 'problem', replacement, true);
    await flush();
    expect(ui.apiError).toHaveBeenCalled();
    expect(tags.props('selectedPublicTags')).toEqual([original, replacement]);
    expect(tags.props('savingPublicTag')).toBe(false);
  });

  it('keeps a pending public tag replacement separate from private tags', async () => {
    const tags = openTags();
    await tags.find('tbody button').trigger('click');
    tags.vm.$emit('emit-add-tag', 'problem', 'private', false);
    await flush();
    expect(tags.props('selectedPrivateTags')).toEqual(['private']);
    expect(tags.props('selectedPublicTags')).toEqual([]);
    expect(api.Problem.removeTag).not.toHaveBeenCalled();
    tags.vm.$emit('emit-add-tag', 'problem', original, true);
    await flush();
    expect(tags.props('selectedPublicTags')).toEqual([original]);
    expect(api.Problem.addTag).toHaveBeenCalledTimes(1);
  });

  it('removes the last tag immediately for lectures', async () => {
    const tags = openTags('');
    await tags.find('tbody button').trigger('click');
    await flush();
    expect(api.Problem.removeTag).toHaveBeenCalled();
    expect(tags.props('selectedPublicTags')).toEqual([]);
    expect(tags.text()).not.toContain(T.problemEditTagPublicRequired);
  });
});
