import { mount, shallowMount } from '@vue/test-utils';
import type { types } from '../../api_types';

import T from '../../lang';

import common_Typeahead from '../common/Typeahead.vue';
import MarkdownEditor from '../common/MarkdownEditor.vue';
import course_Form from './Form.vue';
import { Multiselect } from 'vue-multiselect';

const baseCourseFormProps = {
  allLanguages: { py2: 'Python 2', py3: 'Python 3' },
  course: {
    admission_mode: 'registration',
    alias: 'Newx',
    archived: false,
    assignments: [],
    clarifications: [],
    needs_basic_information: false,
    description: 'New',
    finish_time: new Date(),
    is_admin: true,
    is_curator: true,
    is_teaching_assistant: false,
    name: 'Nuevo',
    objective: 'Objetivo de prueba',
    level: '',
    recommended: false,
    requests_user_information: 'no',
    school_id: 1,
    school_name: 'Escuela curso',
    show_scoreboard: false,
    start_time: new Date(),
    student_count: 3,
    unlimited_duration: false,
    languages: ['py2'],
    teaching_assistant_enabled: false,
    clarificationsPage: 1,
    clarificationsPageSize: 100,
    clarificationsPagerItems: [],
  } as types.CourseDetails,
  update: true,
  searchResultSchools: [
    { key: 1, value: 'New school' },
  ] as types.SchoolListItem[],
};
const selector = '.omegaup-course-details button.btn-primary';

describe('Form.vue', () => {
  it('Should handle course edit form', () => {
    const wrapper = shallowMount(course_Form, {
      propsData: baseCourseFormProps,
    });

    expect(wrapper.find(selector).text()).toBe(T.courseNewFormUpdateCourse);

    const languageMultiselect = wrapper.findComponent(Multiselect);

    expect(languageMultiselect.props('selectLabel')).toBe(
      T.multiselectSelectLabel,
    );
    expect(languageMultiselect.props('selectedLabel')).toBe(
      T.multiselectSelectedLabel,
    );
    expect(languageMultiselect.props('deselectLabel')).toBe(
      T.multiselectDeselectLabel,
    );
  });

  it('Should handle admission mode as normal user', () => {
    const wrapper = shallowMount(course_Form, {
      propsData: Object.assign({}, baseCourseFormProps, { update: false }),
    });

    expect(wrapper.find(selector).text()).toBe(T.courseNewFormScheduleCourse);
  });

  it('Should render a Markdown editor for objective and description', () => {
    const wrapper = shallowMount(course_Form, {
      propsData: baseCourseFormProps,
    });

    const editors = wrapper.findAllComponents(MarkdownEditor);
    expect(editors).toHaveLength(2);
    expect(editors.at(0).props('idPostfix')).toBe('-objective');
    expect(editors.at(1).props('idPostfix')).toBe('-description');
  });

  it('Should make the Markdown editors read only', () => {
    const wrapper = shallowMount(course_Form, {
      propsData: Object.assign({}, baseCourseFormProps, { readOnly: true }),
    });

    const editors = wrapper.findAllComponents(MarkdownEditor);
    expect(editors.at(0).props('readOnly')).toBe(true);
    expect(editors.at(1).props('readOnly')).toBe(true);
  });

  it('Should emit empty-school and block submit when school is removed', async () => {
    const wrapper = mount(course_Form, {
      propsData: {
        ...baseCourseFormProps,
        course: {
          ...baseCourseFormProps.course,
          start_time: new Date('2025-01-01T00:00:00Z'),
          finish_time: new Date('2025-02-01T00:00:00Z'),
        },
        searchResultSchools: [],
      },
    });

    await wrapper.find('form[data-course-form]').trigger('submit');

    expect(wrapper.emitted('empty-school')).toHaveLength(1);
    expect(wrapper.emitted('submit')).toBeUndefined();
  });

  it('Should reject whitespace-only school and allow custom school value on submit', async () => {
    const wrapper = shallowMount(course_Form, {
      propsData: {
        ...baseCourseFormProps,
        course: {
          ...baseCourseFormProps.course,
          start_time: new Date('2025-01-01T00:00:00Z'),
          finish_time: new Date('2025-02-01T00:00:00Z'),
        },
      },
    });

    const typeahead = wrapper.findComponent(common_Typeahead);
    typeahead.vm.$emit('update:value', { key: 0, value: '   ' });
    await wrapper.find('form[data-course-form]').trigger('submit');

    expect(wrapper.emitted('empty-school')).toHaveLength(1);
    expect(wrapper.emitted('submit')).toBeUndefined();

    typeahead.vm.$emit('update:value', { key: 0, value: 'Custom School' });
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted('clear-school-error')).toHaveLength(1);

    await wrapper.find('form[data-course-form]').trigger('submit');
    expect(wrapper.emitted('submit')).toHaveLength(1);
  });

  it('Should mark school typeahead invalid when invalidParameterName is school and reset cleanly', async () => {
    const wrapper = mount(course_Form, {
      propsData: {
        ...baseCourseFormProps,
        course: {
          ...baseCourseFormProps.course,
          start_time: new Date('2025-01-01T00:00:00Z'),
          finish_time: new Date('2025-02-01T00:00:00Z'),
        },
        invalidParameterName: 'school',
        searchResultSchools: [],
      },
    });

    expect(wrapper.find('.is-invalid-school').exists()).toBe(true);
    expect(wrapper.findComponent(common_Typeahead).props('isInvalid')).toBe(
      true,
    );
    expect(wrapper.find('.omegaup-typeahead.is-invalid').exists()).toBe(true);

    ((wrapper.vm as unknown) as { onCancel: () => void }).onCancel();
    expect(wrapper.emitted('emit-cancel')).toHaveLength(1);
    await wrapper.find('form[data-course-form]').trigger('submit');
    expect(wrapper.emitted('empty-school')).toHaveLength(1);
  });
});
