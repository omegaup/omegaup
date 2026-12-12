<template>
  <div class="row">
    <div class="col-md-12 no-right-padding">
      <div class="card mb-5">
        <div class="card-header">
          <h2 class="card-title">{{ T.profileSolvedProblems }}</h2>
        </div>
        <table
          v-for="(problems, user) in groupedSolvedProblems"
          :key="user"
          class="table table-striped"
        >
          <thead>
            <tr>
              <th :colspan="NUM_COLUMNS">{{ user }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="groups in problems" :key="groups[0].alias">
              <td v-for="problem in groups" :key="problem.alias">
                <a :href="`/arena/problem/${problem.alias}/`">{{
                  problem.title
                }}</a>
              </td>
            </tr>
          </tbody>
        </table>
        <div v-show="!solvedProblems">
          <img src="/media/wait.gif" :alt="T.wordsLoading" />
        </div>
      </div>
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">{{ T.profileUnsolvedProblems }}</h2>
        </div>
        <table
          v-for="(problems, user) in groupedUnsolvedProblems"
          :key="user"
          class="table table-striped"
        >
          <thead>
            <tr>
              <th :colspan="NUM_COLUMNS">{{ user }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="groups in problems" :key="groups[0].alias">
              <td v-for="problem in groups" :key="problem.alias">
                <a :href="`/arena/problem/${problem.alias}/`">{{
                  problem.title
                }}</a>
              </td>
            </tr>
          </tbody>
        </table>
        <div v-show="!unsolvedProblems">
          <img src="/media/wait.gif" :alt="T.wordsLoading" />
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import type { PropType } from 'vue';
import { omegaup } from '../../omegaup';
import T from '../../lang';

interface CourseProblems {
  [user: string]: omegaup.Problem[];
}

interface GroupedCourseProblems {
  [user: string]: omegaup.Problem[][];
}

export default defineComponent({
  name: 'ActivitySubmissionsList',
  props: {
    solvedProblems: {
      type: Object as PropType<CourseProblems>,
      required: true,
    },
    unsolvedProblems: {
      type: Object as PropType<CourseProblems>,
      required: true,
    },
  },
  data() {
    return {
      T,
      NUM_COLUMNS: 3 as const,
    };
  },
  computed: {
    groupedSolvedProblems(): GroupedCourseProblems {
      return this.groupElements(this.solvedProblems);
    },
    groupedUnsolvedProblems(): GroupedCourseProblems {
      return this.groupElements(this.unsolvedProblems);
    },
  },
  methods: {
    groupElements(elements: CourseProblems): GroupedCourseProblems {
      let groups: GroupedCourseProblems = {};
      for (let user in elements) {
        groups[user] = [];
        for (let i = 0; i < elements[user].length; i += this.NUM_COLUMNS) {
          groups[user].push(elements[user].slice(i, i + this.NUM_COLUMNS));
        }
      }
      return groups;
    },
  },
});
</script>
