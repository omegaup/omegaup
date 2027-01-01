import { mount, shallowMount } from '@vue/test-utils';

import T from '../../lang';
import type { types } from '../../api_types';
import { omegaup } from '../../omegaup';

import course_AssignmentDetails from './AssignmentDetails.vue';

describe('AssignmentDetails.vue', () => {
  beforeEach(() => {
    const div = document.createElement('div');
    div.id = 'root';
    document.body.appendChild(div);
  });

  afterAll(() => {
    const rootDiv = document.getElementById('root');
    if (rootDiv) {
      document.removeChild(rootDiv);
    }
  });

  const propsData = {
    assignment: {} as omegaup.Assignment,
    assignmentFormMode: omegaup.AssignmentFormMode.New,
    finishTimeCourse: new Date(),
    startTimeCourse: new Date(),
    unlimitedDurationCourse: false,
    invalidParameterName: '',
    courseAlias: 'course_alias',
  };

  it('Should handle empty assignments and progress as admin', () => {
    const wrapper = shallowMount(course_AssignmentDetails, { propsData });

    expect(wrapper.find('form button[type=submit].submit').text()).toBe(
      T.courseAssignmentNewFormSchedule,
    );
  });

  it('Should handle submit action for a new assignment', async () => {
    const wrapper = shallowMount(course_AssignmentDetails, {
      attachTo: '#root',
      propsData,
    });

    await wrapper.setData({
      name: 'new assignment',
      alias: 'na',
      description: 'description',
    });
    await wrapper.find('form button[type=submit].submit').trigger('click');
    expect(wrapper.emitted('add-assignment')).toBeDefined();
    expect(wrapper.emitted('add-assignment')).toEqual([
      [
        {
          alias: 'na',
          assignment_type: 'homework',
          course_alias: 'course_alias',
          description: 'description',
          name: 'new assignment',
          problems: '[]',
          start_time: expect.any(Number),
          unlimited_duration: true,
        },
      ],
    ]);

    wrapper.destroy();
  });

  it('Should handle submit action for an existing assignment', async () => {
    const wrapper = shallowMount(course_AssignmentDetails, {
      attachTo: '#root',
      propsData: {
        ...propsData,
        ...{
          assignmentFormMode: omegaup.AssignmentFormMode.Edit,
          assignment: {
            alias: 'assignment_alias',
            description: 'description',
            name: 'original name',
          },
        },
      },
    });

    await wrapper.setData({
      name: 'updated name',
      description: 'updated description',
    });
    await wrapper.find('form button[type=submit].submit').trigger('click');
    expect(wrapper.emitted('update-assignment')).toBeDefined();
    expect(wrapper.emitted('update-assignment')).toEqual([
      [
        {
          assignment: 'assignment_alias',
          assignment_type: 'homework',
          course: 'course_alias',
          description: 'updated description',
          name: 'updated name',
          start_time: expect.any(Number),
          unlimited_duration: true,
        },
      ],
    ]);

    wrapper.destroy();
  });

  it('Should handle submit action for an existing assignment with runs', async () => {
    const wrapper = shallowMount(course_AssignmentDetails, {
      attachTo: '#root',
      propsData: {
        ...propsData,
        ...{
          assignmentFormMode: omegaup.AssignmentFormMode.Edit,
          assignment: {
            alias: 'assignment_alias',
            description: 'description',
            name: 'original name',
            has_runs: true,
          },
        },
      },
    });

    await wrapper.setData({
      name: 'updated name',
      description: 'updated description',
    });
    await wrapper.find('form button[type=submit].submit').trigger('click');
    expect(wrapper.emitted('update-assignment')).toBeDefined();
    expect(wrapper.emitted('update-assignment')).toEqual([
      [
        {
          assignment: 'assignment_alias',
          assignment_type: 'homework',
          course: 'course_alias',
          description: 'updated description',
          name: 'updated name',
          unlimited_duration: true,
        },
      ],
    ]);

    wrapper.destroy();
  });

  describe('Changing the content type of an existing assignment', () => {
    const mountWithAssignment = (assignment: Partial<types.CourseAssignment>) =>
      shallowMount(course_AssignmentDetails, {
        propsData: {
          ...propsData,
          assignmentFormMode: omegaup.AssignmentFormMode.Edit,
          assignment,
        },
      });

    const homework = {
      alias: 'assignment_alias',
      assignment_type: 'homework',
      description: 'description',
      name: 'original name',
    };

    it('Should restore the original type when the edition is cancelled', async () => {
      const assignment = { ...homework };
      const wrapper = mountWithAssignment(assignment);
      const select = wrapper.find('select');

      await select.setValue('lesson');
      expect(assignment.assignment_type).toBe('homework');

      await wrapper.find('button[type=reset]').trigger('click');
      expect((select.element as HTMLSelectElement).value).toBe('homework');

      wrapper.destroy();
    });

    it('Should warn about unsaved changes', async () => {
      const wrapper = mountWithAssignment({ ...homework });
      const isLeavingPagePrevented = () =>
        !window.dispatchEvent(new Event('beforeunload', { cancelable: true }));

      expect(isLeavingPagePrevented()).toBe(false);
      await wrapper.find('select').setValue('lesson');
      expect(isLeavingPagePrevented()).toBe(true);

      wrapper.destroy();
    });

    it('Should update the problem list labels without reloading the problems', async () => {
      const wrapper = mount(course_AssignmentDetails, {
        propsData: {
          ...propsData,
          assignmentFormMode: omegaup.AssignmentFormMode.Edit,
          assignment: { ...homework },
          assignmentProblems: [],
          searchResultProblems: [],
        },
      });
      const problemList = wrapper.find('[data-course-problemlist]');
      expect(problemList.text()).toContain(T.courseAddProblemsAdd);

      await wrapper.find('select').setValue('lesson');
      await wrapper.vm.$nextTick();

      expect(problemList.text()).toContain(T.courseAddLecturesAdd);
      expect(wrapper.emitted('select-assignment')).toBeUndefined();

      wrapper.destroy();
    });
  });

  it('Should update the problem list labels when the type of new content changes', async () => {
    const wrapper = mount(course_AssignmentDetails, {
      propsData: {
        ...propsData,
        assignmentFormMode: omegaup.AssignmentFormMode.New,
        assignment: {},
        assignmentProblems: [],
        searchResultProblems: [],
      },
    });
    const problemList = wrapper.find('[data-course-problemlist]');
    expect(problemList.text()).toContain(T.courseAddProblemsAdd);

    await wrapper.find('select').setValue('lesson');
    expect(problemList.text()).toContain(T.courseAddLecturesAdd);

    wrapper.destroy();
  });
});
