import { shallowMount } from '@vue/test-utils';
import * as monaco from 'monaco-editor';

import DiffEditor from './DiffEditor.vue';
import MonacoEditor from './MonacoEditor.vue';
import store from './GraderStore';

jest.mock('monaco-editor', () => {
  const createModel = () => ({
    dispose: jest.fn(),
    getValue: jest.fn(() => ''),
    onDidChangeContent: jest.fn(),
    setValue: jest.fn(),
  });
  return {
    editor: {
      create: jest.fn(() => {
        const model = createModel();
        return {
          dispose: jest.fn(),
          getModel: jest.fn(() => model),
          layout: jest.fn(),
          updateOptions: jest.fn(),
        };
      }),
      createDiffEditor: jest.fn(() => ({
        dispose: jest.fn(),
        layout: jest.fn(),
        setModel: jest.fn(),
      })),
      createModel: jest.fn(createModel),
      setModelLanguage: jest.fn(),
    },
  };
});

describe('Monaco editors cleanup', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    store.commit('request.language', 'py3');
  });

  it('Should release the editor, its model and the window listeners', () => {
    const addSpy = jest.spyOn(window, 'addEventListener');
    const removeSpy = jest.spyOn(window, 'removeEventListener');

    const wrapper = shallowMount(MonacoEditor, {
      propsData: {
        storeMapping: {
          contents: 'request.source',
          language: 'request.language',
          module: 'moduleName',
        },
      },
    });

    const editor = (monaco.editor.create as jest.Mock).mock.results[0].value;
    const model = editor.getModel();
    const events = [
      'code-and-language-set',
      'grader:auto-detect-preference',
      'grader:manual-language-change',
      'resize',
      'trigger-auto-detect',
    ];
    const listeners = addSpy.mock.calls.filter(([type]) =>
      events.includes(type),
    );
    expect(listeners.map(([type]) => type).sort()).toEqual(events);
    expect(editor.dispose).not.toHaveBeenCalled();

    wrapper.destroy();

    expect(editor.dispose).toHaveBeenCalledTimes(1);
    expect(model.dispose).toHaveBeenCalledTimes(1);
    for (const [type, listener] of listeners) {
      expect(removeSpy).toHaveBeenCalledWith(type, listener);
    }

    addSpy.mockRestore();
    removeSpy.mockRestore();
  });

  it('Should release the diff editor and both of its models', () => {
    store.commit('createCase', {
      name: 'sample',
      in: '1',
      out: '2',
      weight: 1,
    });
    const wrapper = shallowMount(DiffEditor, {
      propsData: {
        storeMapping: {
          originalContents: 'inputOut',
          modifiedContents: 'outputStdout',
        },
      },
    });

    const editor = (monaco.editor.createDiffEditor as jest.Mock).mock.results[0]
      .value;
    const models = (monaco.editor.createModel as jest.Mock).mock.results.map(
      ({ value }) => value,
    );
    expect(models).toHaveLength(2);

    wrapper.destroy();

    expect(editor.dispose).toHaveBeenCalledTimes(1);
    for (const model of models) {
      expect(model.dispose).toHaveBeenCalledTimes(1);
    }
  });
});
