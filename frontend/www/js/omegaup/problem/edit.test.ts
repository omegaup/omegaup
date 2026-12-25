import { createWrapper, Wrapper } from '@vue/test-utils';
import Vue from 'vue';
import VueTypeaheadBootstrap from 'vue-typeahead-bootstrap';
import * as api from '../api';
import { types } from '../api_types';
import { OmegaUp } from '../omegaup';
import * as ui from '../ui';
import T from '../lang';
import Edit from '../components/problem/Edit.vue';
import Tags from '../components/problem/Tags.vue';
import { mountProblemEdit } from './edit';

describe('problem editor', () => {
  let wrapper: Wrapper<Vue>;
  const original = 'problemTagArrays';
  const replacement = 'problemTagStrings';
  const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

  function payload(): types.ProblemEditPayload {
    return {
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
      languages: 'py3',
      publicTags: [original, replacement],
      selectedPublicTags: [original],
      selectedPrivateTags: [],
      levelTags: [
        'problemLevelBasicKarel',
        'problemLevelIntermediateMathsInProgramming',
      ],
      problemLevel: 'problemLevelBasicKarel',
    };
  }

  function openEditor(overrides: Partial<types.ProblemEditPayload> = {}) {
    wrapper = createWrapper(mountProblemEdit({ ...payload(), ...overrides }));
    return wrapper.findComponent(Edit);
  }

  function openTags(languages = 'py3') {
    openEditor({ languages });
    return wrapper.findComponent(Tags);
  }

  beforeEach(() => {
    window.history.replaceState(null, '', '#tags');
    document.body.innerHTML = '<div id="main-container"></div>';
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

  it('mounts the tags tab from the page payload on ready and follows hash changes', async () => {
    const mount = jest.spyOn(Vue.prototype, '$mount');
    jest.spyOn(types.payloadParsers, 'ProblemEditPayload').mockReturnValue({
      ...payload(),
      statusSuccess: true,
    });
    OmegaUp._notify('ready');
    wrapper = createWrapper(mount.mock.results[0].value as Vue);
    expect(wrapper.findComponent(Tags).props('selectedPublicTags')).toEqual([
      original,
    ]);
    expect(ui.success).toHaveBeenCalledWith(T.problemEditUpdatedSuccessfully);

    window.history.replaceState(null, '', '#download');
    window.dispatchEvent(new Event('hashchange'));
    await Vue.nextTick();
    expect(wrapper.findComponent(Tags).exists()).toBe(false);
    expect(wrapper.text()).toContain(T.problemDownloadZip);
  });

  it('ignores another public tag change until the current save finishes', async () => {
    const tags = openTags();
    let finishSave!: (result: { name: string }) => void;
    jest.spyOn(api.Problem, 'addTag').mockReturnValueOnce(
      new Promise((resolve) => {
        finishSave = resolve;
      }),
    );
    const typeahead = tags.findComponent(VueTypeaheadBootstrap);
    typeahead.vm.$emit('hit', replacement);
    await Vue.nextTick();
    expect(tags.find('tbody button').attributes('disabled')).toBeDefined();
    typeahead.vm.$emit('hit', replacement);
    expect(api.Problem.addTag).toHaveBeenCalledTimes(1);
    finishSave({ name: replacement });
    await flush();
    expect(tags.props('selectedPublicTags')).toEqual([original, replacement]);
    await tags.find('tbody button').trigger('click');
    await flush();
    expect(tags.props('selectedPublicTags')).toEqual([replacement]);
    expect(api.Problem.removeTag).toHaveBeenCalledTimes(1);
  });

  it('saves the problem level and tag permissions independently of a pending replacement', async () => {
    const tags = openTags();
    const level = 'problemLevelIntermediateMathsInProgramming';
    jest.spyOn(api.Problem, 'updateProblemLevel').mockResolvedValue({});
    jest.spyOn(api.Problem, 'update').mockResolvedValue({ rejudged: false });
    await tags.find('tbody button').trigger('click');
    await tags.find('select').setValue(level);
    await tags.find('button.btn-primary').trigger('click');
    await tags.find('input[type="checkbox"]').setChecked(true);
    await flush();
    expect(api.Problem.updateProblemLevel).toHaveBeenCalledWith({
      problem_alias: 'problem',
      level_tag: level,
    });
    expect(tags.props('problemLevel')).toBe(level);
    expect(api.Problem.update).toHaveBeenCalledWith(
      expect.objectContaining({
        allow_user_add_tags: true,
        problem_alias: 'problem',
      }),
    );
    expect(tags.props('selectedPublicTags')).toEqual([]);
    expect(api.Problem.removeTag).not.toHaveBeenCalled();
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
    await tags
      .find(`input[placeholder="${T.privateTagsPlaceholder}"]`)
      .setValue('private');
    await tags.find('button.btn-outline-primary').trigger('click');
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

  describe('editor navigation and actions', () => {
    it('keeps an unsaved replacement when navigating away and back', async () => {
      const tags = openTags();
      await tags.find('tbody button').trigger('click');
      await wrapper.find('[data-tab-admins]').trigger('click');
      await wrapper.find('[data-tab-tags]').trigger('click');
      const reopened = wrapper.findComponent(Tags);
      expect(reopened.props('selectedPublicTags')).toEqual([]);
      reopened
        .findComponent(VueTypeaheadBootstrap)
        .vm.$emit('hit', replacement);
      await flush();
      expect(reopened.props('selectedPublicTags')).toEqual([replacement]);
      expect(api.Problem.removeTag).toHaveBeenCalledWith({
        problem_alias: 'problem',
        name: original,
      });
    });

    it('shows the server error if saving the problem failed', () => {
      const error = jest.spyOn(ui, 'error').mockImplementation(() => {});
      openEditor({ statusError: 'Invalid tag' });
      expect(error).toHaveBeenCalledWith('Invalid tag');
      expect(ui.success).not.toHaveBeenCalled();
    });

    describe.each(['statement', 'solution'])('%s translations', (prop) => {
      const kind = prop === 'statement' ? 'statements' : 'solution';

      function openTranslations() {
        const editor = openEditor();
        const drafts: types.Statements = {};
        const changeLanguage = async (language: string) => {
          editor.vm.$emit(
            'update-markdown-contents',
            drafts,
            language,
            '',
            kind,
          );
          await flush();
          return editor.props(prop);
        };
        return changeLanguage;
      }

      it('caches the requested language and ignores fallback text', async () => {
        const changeLanguage = openTranslations();
        const translation = {
          language: 'en',
          markdown: 'English',
          images: {},
          sources: {},
        };
        const request =
          prop === 'statement'
            ? jest.spyOn(api.Problem, 'details').mockResolvedValue({
                statement: translation,
              } as types.ProblemDetails)
            : jest
                .spyOn(api.Problem, 'solution')
                .mockResolvedValue({ solution: translation });
        expect(await changeLanguage('en')).toMatchObject(translation);
        expect(await changeLanguage('pt')).toMatchObject({
          language: 'pt',
          markdown: '',
        });
        expect(await changeLanguage('en')).toMatchObject(translation);
        expect(request).toHaveBeenCalledTimes(2);
      });

      it('starts blank for a missing translation and reports other errors', async () => {
        const changeLanguage = openTranslations();
        const request =
          prop === 'statement'
            ? jest.spyOn(api.Problem, 'details')
            : jest.spyOn(api.Problem, 'solution');
        const failure = { httpStatusCode: 500 };
        request
          .mockRejectedValueOnce({ httpStatusCode: 404 })
          .mockRejectedValueOnce(failure);
        expect(await changeLanguage('pt')).toMatchObject({
          language: 'pt',
          markdown: '',
        });
        expect(ui.apiError).not.toHaveBeenCalled();
        expect(await changeLanguage('en')).toMatchObject({ language: 'pt' });
        expect(ui.apiError).toHaveBeenCalledWith(failure);
      });
    });

    it('refreshes the administrator lists after user and group changes', async () => {
      const editor = openEditor();
      const admins = [{ username: 'sam', role: 'admin' }];
      const groups = [{ alias: 'teachers', name: 'Teachers', role: 'admin' }];
      jest
        .spyOn(api.Problem, 'admins')
        .mockResolvedValueOnce({ admins, group_admins: [] })
        .mockResolvedValueOnce({ admins, group_admins: groups })
        .mockResolvedValueOnce({ admins: [], group_admins: groups })
        .mockResolvedValueOnce({ admins: [], group_admins: [] });
      jest.spyOn(api.Problem, 'addAdmin').mockResolvedValue({});
      jest.spyOn(api.Problem, 'addGroupAdmin').mockResolvedValue({});
      jest.spyOn(api.Problem, 'removeAdmin').mockResolvedValue({});
      jest.spyOn(api.Problem, 'removeGroupAdmin').mockResolvedValue({});
      editor.vm.$emit('add-admin', 'sam');
      await flush();
      expect(editor.props('admins')).toEqual(admins);
      editor.vm.$emit('add-group-admin', 'teachers');
      await flush();
      expect(editor.props('groups')).toEqual(groups);
      editor.vm.$emit('remove-admin', 'sam');
      await flush();
      expect(editor.props('admins')).toEqual([]);
      editor.vm.$emit('remove-group-admin', 'teachers');
      await flush();
      expect(editor.props('groups')).toEqual([]);
    });

    it('escapes search results and omits groups that already administer the problem', async () => {
      const editor = openEditor({
        groupAdmins: [{ alias: 'existing', name: 'Existing', role: 'admin' }],
      });
      jest.spyOn(api.User, 'list').mockResolvedValue({
        results: [{ key: 'sam', value: 'Sam <S>' }],
      });
      jest.spyOn(api.Group, 'list').mockResolvedValue([
        { label: 'Existing', value: 'existing' },
        { label: 'A & B', value: 'new' },
      ]);
      editor.vm.$emit('update-search-result-users', 'sam');
      editor.vm.$emit('update-search-result-groups', 'a');
      await flush();
      expect(editor.props('searchResultUsers')).toEqual([
        { key: 'sam', value: '01.- Sam &lt;S&gt; (<strong>sam</strong>)' },
      ]);
      expect(editor.props('searchResultGroups')).toEqual([
        { key: 'new', value: 'A &amp; B (<strong>new</strong>)' },
      ]);
    });

    it('loads run differences for a revision and publishes the selected version', async () => {
      const editor = openEditor();
      const revision = { commit: 'commit-id', version: 'version-id' };
      const versions = { runsDiff: {} };
      const diff = [{ guid: 'run', username: 'sam', new_score: 100 }];
      jest.spyOn(api.Problem, 'runsDiff').mockResolvedValue({ diff });
      jest.spyOn(api.Problem, 'selectVersion').mockResolvedValue({});
      editor.vm.$emit('runs-diff', versions, revision);
      await flush();
      expect(versions.runsDiff).toEqual({ [revision.version]: diff });
      editor.vm.$emit('select-version', revision, true);
      await flush();
      expect(api.Problem.selectVersion).toHaveBeenCalledWith({
        problem_alias: 'problem',
        commit: revision.commit,
        update_published: true,
      });
      expect(ui.success).toHaveBeenCalledWith(T.problemVersionUpdated);
    });
  });
});
