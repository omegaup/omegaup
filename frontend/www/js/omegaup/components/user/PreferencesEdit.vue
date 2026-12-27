<template>
  <form role="form" class="card-body" @submit.prevent="onUpdateUserPreferences">
    <div class="form-group">
      <label>{{ T.userEditProfileImage }}</label>
      <a :href="GravatarURL" target="_blank" data-email class="btn btn-link">
        {{ T.userEditGravatar }} {{ email }}
      </a>
    </div>
    <div class="form-group">
      <label>{{ T.userEditLanguage }}</label>
      <select
        v-model="locale"
        data-locale
        data-preference-language
        class="custom-select"
      >
        <option value="es">{{ T.wordsSpanish }}</option>
        <option value="en">{{ T.wordsEnglish }}</option>
        <option value="pt">{{ T.wordsPortuguese }}</option>
      </select>
    </div>
    <div class="form-group">
      <label>{{ T.userEditPreferredProgrammingLanguage }}</label>
      <select
        v-model="preferredLanguage"
        data-preferred-language
        class="custom-select"
      >
        <option value="">
          {{ T.userEditPreferredProgrammingLanguagePlaceholder }}
        </option>
        <option
          v-for="[extension, name] in Object.entries(programmingLanguages)"
          :key="extension"
          :value="extension"
        >
          {{ name }}
        </option>
      </select>
    </div>
    <div class="form-group">
      <label>{{ T.userObjectivesModalDescriptionUsage }}</label>
      <select
        v-model="learningTeachingObjective"
        data-learning-teaching-objective
        class="custom-select"
      >
        <option :value="ObjectivesAnswers.Learning">
          {{ T.userObjectivesModalAnswerLearning }}
        </option>
        <option :value="ObjectivesAnswers.Teaching">
          {{ T.userObjectivesModalAnswerTeaching }}
        </option>
        <option :value="ObjectivesAnswers.LearningAndTeaching">
          {{ T.userObjectivesModalAnswerLearningAndTeaching }}
        </option>
        <option :value="ObjectivesAnswers.None">
          {{ T.userObjectivesModalAnswerNone }}
        </option>
      </select>
    </div>
    <div
      v-show="learningTeachingObjective !== ObjectivesAnswers.None"
      class="form-group"
    >
      <label>{{ scholarCompetitiveObjectiveQuestion }}</label>
      <select
        v-model="scholarCompetitiveObjective"
        :disabled="learningTeachingObjective === ObjectivesAnswers.None"
        data-scholar-competitive-objective
        class="custom-select"
      >
        <option :value="ObjectivesAnswers.Scholar">
          {{ T.userObjectivesModalAnswerScholar }}
        </option>
        <option :value="ObjectivesAnswers.Competitive">
          {{ T.userObjectivesModalAnswerCompetitive }}
        </option>
        <option :value="ObjectivesAnswers.ScholarAndCompetitive">
          {{ T.userObjectivesModalAnswerScholarAndCompetitive }}
        </option>
        <option :value="ObjectivesAnswers.Other">
          {{ T.userObjectivesModalAnswerOther }}
        </option>
      </select>
    </div>
    <div class="form-group">
      <div class="d-inline-flex align-items-center">
        <label class="mb-0">
          <input
            v-model="isPrivate"
            type="checkbox"
            :checked="isPrivate"
            data-is-private
            class="mr-2"
            @change="handlePrivateProfileCheckboxChange"
          />{{ T.userEditPrivateProfile }}
        </label>
        <!-- id-lint off -->
        <b-button
          id="popover-private-profile"
          class="ml-1"
          size="sm"
          variant="none"
          @click="show = !show"
        >
          <font-awesome-icon :icon="['fas', 'question-circle']" />
        </b-button>
        <!-- id-lint on -->
      </div>
      <b-popover
        :show.sync="show"
        target="popover-private-profile"
        variant="danger"
        placement="bottom"
      >
        <template #title>{{ T.profilePrivateRankMessageTitle }}</template>
        {{ T.profilePrivateRankMessage }}
      </b-popover>
    </div>
    <div class="form-group">
      <label>
        <input
          v-model="hideProblemTags"
          type="checkbox"
          :checked="hideProblemTags"
          data-hide-problem-tags
          class="mr-2"
        />{{ T.userEditHideProblemTags }}
      </label>
    </div>
    <div class="mt-3">
      <button
        type="submit"
        class="btn btn-primary mr-2"
        data-preference-save-button
      >
        {{ T.wordsSaveChanges }}
      </button>
      <a href="/profile/" class="btn btn-cancel">{{ T.wordsCancel }}</a>
    </div>
  </form>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import type { PropType } from 'vue';
import Vue from 'vue';
import { ObjectivesAnswers } from './ObjectivesQuestions.vue';
import type { types } from '../../api_types';
import T from '../../lang';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { getExternalUrl } from '../../urlHelper';

// Import Bootstrap and BootstrapVue CSS files (order is important)
import 'bootstrap/dist/css/bootstrap.css';
import 'bootstrap-vue/dist/bootstrap-vue.css';

// Import Only Required Plugins
import { ButtonPlugin, PopoverPlugin } from 'bootstrap-vue';
Vue.use(ButtonPlugin);
Vue.use(PopoverPlugin);

export default defineComponent({
  name: 'UserPreferencesEdit',
  components: {
    FontAwesomeIcon,
  },
  props: {
    profile: {
      type: Object as PropType<types.UserProfileInfo>,
      required: true,
    },
  },
  emits: ['update-user-preferences'],
  data(): {
    show: boolean;
    T: typeof T;
    ObjectivesAnswers: typeof ObjectivesAnswers;
    email: string;
    locale: null | string;
    preferredLanguage: string;
    programmingLanguages: { [key: string]: string };
    isPrivate: boolean;
    hideProblemTags: boolean;
    hasCompetitiveObjective: boolean;
    hasLearningObjective: boolean;
    hasScholarObjective: boolean;
    hasTeachingObjective: boolean;
  } {
    return {
      show: false,
      T,
      ObjectivesAnswers,
      email: this.profile.email ?? '',
      locale: this.profile.locale ?? null,
      preferredLanguage: this.profile.preferred_language ?? '',
      programmingLanguages: this.profile.programming_languages ?? {},
      isPrivate: this.profile.is_private,
      hideProblemTags: this.profile.hide_problem_tags,
      hasCompetitiveObjective: this.profile.has_competitive_objective ?? false,
      hasLearningObjective: this.profile.has_learning_objective ?? true,
      hasScholarObjective: this.profile.has_scholar_objective ?? true,
      hasTeachingObjective: this.profile.has_teaching_objective ?? false,
    };
  },
  computed: {
    scholarCompetitiveObjectiveQuestion(): string {
      if (this.hasLearningObjective && this.hasTeachingObjective) {
        return this.T.userObjectivesModalDescriptionLearningAndTeaching;
      }
      if (this.hasLearningObjective) {
        return this.T.userObjectivesModalDescriptionLearning;
      }
      if (this.hasTeachingObjective) {
        return this.T.userObjectivesModalDescriptionTeaching;
      }
      return T.userObjectivesModalDescriptionUsage;
    },

    GravatarURL(): string {
      return getExternalUrl('GravatarURL');
    },

    learningTeachingObjective: {
      get(): string {
        if (this.hasLearningObjective && this.hasTeachingObjective) {
          return ObjectivesAnswers.LearningAndTeaching;
        }
        if (this.hasLearningObjective) {
          return ObjectivesAnswers.Learning;
        }
        if (this.hasTeachingObjective) {
          return ObjectivesAnswers.Teaching;
        }
        return ObjectivesAnswers.None;
      },
      set(newValue: string): void {
        switch (newValue) {
          case ObjectivesAnswers.Learning:
            this.hasLearningObjective = true;
            this.hasTeachingObjective = false;
            break;
          case ObjectivesAnswers.Teaching:
            this.hasLearningObjective = false;
            this.hasTeachingObjective = true;
            break;
          case ObjectivesAnswers.LearningAndTeaching:
            this.hasLearningObjective = true;
            this.hasTeachingObjective = true;
            break;
          case ObjectivesAnswers.None:
            this.hasLearningObjective = false;
            this.hasTeachingObjective = false;
            this.hasScholarObjective = false;
            this.hasCompetitiveObjective = false;
            break;
        }
      },
    },

    scholarCompetitiveObjective: {
      get(): string {
        if (this.hasCompetitiveObjective && this.hasScholarObjective) {
          return ObjectivesAnswers.ScholarAndCompetitive;
        }
        if (this.hasCompetitiveObjective) {
          return ObjectivesAnswers.Competitive;
        }
        if (this.hasScholarObjective) {
          return ObjectivesAnswers.Scholar;
        }
        return ObjectivesAnswers.Other;
      },
      set(newValue: string): void {
        switch (newValue) {
          case ObjectivesAnswers.Scholar:
            this.hasScholarObjective = true;
            this.hasCompetitiveObjective = false;
            break;
          case ObjectivesAnswers.Competitive:
            this.hasScholarObjective = false;
            this.hasCompetitiveObjective = true;
            break;
          case ObjectivesAnswers.ScholarAndCompetitive:
            this.hasScholarObjective = true;
            this.hasCompetitiveObjective = true;
            break;
          case ObjectivesAnswers.Other:
            this.hasScholarObjective = false;
            this.hasCompetitiveObjective = false;
            break;
        }
      },
    },
  },
  methods: {
    onUpdateUserPreferences(): void {
      this.$emit('update-user-preferences', {
        userPreferences: {
          locale: this.locale,
          preferred_language:
            this.preferredLanguage === '' ? null : this.preferredLanguage,
          is_private: this.isPrivate,
          hide_problem_tags: this.hideProblemTags,
          has_competitive_objective: this.hasCompetitiveObjective,
          has_learning_objective: this.hasLearningObjective,
          has_scholar_objective: this.hasScholarObjective,
          has_teaching_objective: this.hasTeachingObjective,
        },
        localeChanged: this.locale !== (this.profile.locale ?? null),
      });
    },

    handlePrivateProfileCheckboxChange(): void {
      this.show = this.isPrivate;
    },
  },
});
</script>

<style lang="scss" scoped>
#popover-private-profile {
  &:focus,
  &:active:focus {
    box-shadow: none;
    outline: none;
  }
}
</style>
