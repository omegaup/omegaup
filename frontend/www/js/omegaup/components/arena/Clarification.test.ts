import { ComponentOptions } from 'vue';
import { shallowMount } from '@vue/test-utils';

import T from '../../lang';

import arena_Clarification from './Clarification.vue';
import * as ui from '../../ui';

describe('Clarification.vue', () => {
  const clarification = {
    answer: null,
    author: 'omegaUp',
    clarification_id: 1,
    message: 'Clarificación de prueba 1',
    assignment_alias: 'Tarea de prueba',
    problem_alias: 'Problema de prueba',
    public: false,
    receiver: null,
    time: new Date(),
  };

  it('Should handle contest clarification', async () => {
    const wrapper = shallowMount(arena_Clarification as ComponentOptions<Vue>, {
      propsData: {
        clarification,
        isAdmin: true,
      },
    });

    expect(wrapper.text()).toContain(clarification.problem_alias);
    expect(wrapper.find('label.form-check-label').text()).toBe(T.wordsPublic);
  });

  it('Should handle contest clarification on behalf', async () => {
    const wrapper = shallowMount(arena_Clarification as ComponentOptions<Vue>, {
      propsData: {
        clarification: { ...clarification, ...{ receiver: 'user' } },
        isAdmin: true,
      },
    });

    expect(wrapper.find('span[data-author]').text()).toContain(
      ui.formatString(T.clarificationsOnBehalf, {
        author: 'omegaUp',
        receiver: 'user',
      }),
    );
  });

  it('Should handle course clarification', async () => {
    const wrapper = shallowMount(arena_Clarification as ComponentOptions<Vue>, {
      propsData: {
        clarification,
        isAdmin: true,
      },
    });

    expect(wrapper.text()).toContain(clarification.assignment_alias);
    expect(wrapper.find('label.form-check-label').text()).toBe(T.wordsPublic);
  });

  it.each([false, true])(
    'Should only publish an answered private clarification after confirmation (%s)',
    async (confirmed) => {
      const confirm = jest.spyOn(window, 'confirm').mockReturnValue(confirmed);
      try {
        const wrapper = shallowMount(
          arena_Clarification as ComponentOptions<Vue>,
          {
            propsData: {
              clarification: { ...clarification, answer: 'Not necessarily.' },
              isAdmin: true,
            },
          },
        );
        await wrapper.find('[data-make-clarification-public]').trigger('click');

        expect(confirm).toHaveBeenCalledWith(T.clarificationMakePublicConfirm);
        expect(wrapper.emitted('clarification-response')).toEqual(
          confirmed ? [[{ clarification_id: 1, public: true }]] : undefined,
        );
      } finally {
        confirm.mockRestore();
      }
    },
  );

  it.each([false, true])(
    'Should edit the saved answer without changing visibility (public: %s)',
    async (isPublic) => {
      const answer = 'Not necessarily.';
      const wrapper = shallowMount(
        arena_Clarification as ComponentOptions<Vue>,
        {
          propsData: {
            clarification: { ...clarification, answer, public: isPublic },
            isAdmin: true,
          },
        },
      );
      expect(wrapper.find('[data-make-clarification-public]').exists()).toBe(
        !isPublic,
      );
      await wrapper.find('input[type="checkbox"]').setChecked();
      expect(wrapper.find('textarea').element).toHaveValue(answer);
      expect(wrapper.find('input[type="checkbox"]').exists()).toBe(false);

      await wrapper.find('form').trigger('submit');
      expect(wrapper.emitted('clarification-response')).toEqual([
        [{ clarification_id: 1, answer }],
      ]);
    },
  );
});
