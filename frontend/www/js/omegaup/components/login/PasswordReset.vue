<template>
  <div class="card">
    <h2 class="card-header">{{ T.passwordResetResetTitle }}</h2>
    <div class="card-body">
      <form class="password-reset-form">
        <div class="form-group">
          <label class="h5" :for="passwordId">{{
            T.passwordResetPassword
          }}</label>
          <omegaup-password-input
            :id="passwordId"
            v-model="password"
            name="password"
            autocomplete="new-password"
          />
        </div>
        <div class="form-group">
          <label class="h5" :for="confirmationId">
            {{ T.passwordResetPasswordConfirmation }}
          </label>
          <omegaup-password-input
            :id="confirmationId"
            v-model="passwordConfirmation"
            :input-class="confirmationClass"
            :aria-describedby="feedbackId"
            :aria-invalid="
              confirmationClass === 'is-invalid' ? 'true' : 'false'
            "
            name="password_confirmation"
            autocomplete="new-password"
          />
          <div :id="feedbackId" role="status">
            <small v-if="confirmationClass === 'is-valid'" class="text-success">
              {{ T.passwordResetPasswordsMatch }}
            </small>
            <small v-else-if="confirmationClass" class="text-danger">
              {{ T.passwordMismatch }}
            </small>
          </div>
        </div>
        <div class="form-group">
          <button
            type="button"
            class="btn btn-primary form-control"
            @click.prevent="
              $emit(
                'reset-password',
                email,
                resetToken,
                password,
                passwordConfirmation,
              )
            "
          >
            {{ T.wordsSaveChanges }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import uniqueId from 'lodash/uniqueId';
import T from '../../lang';
import omegaup_PasswordInput from '../common/PasswordInput.vue';

export default defineComponent({
  name: 'PasswordReset',
  components: {
    'omegaup-password-input': omegaup_PasswordInput,
  },
  props: {
    email: {
      type: String,
      default: undefined,
    },
    resetToken: {
      type: String,
      default: undefined,
    },
  },
  data() {
    return {
      T,
      passwordId: uniqueId('new-password-'),
      confirmationId: uniqueId('password-confirmation-'),
      feedbackId: uniqueId('password-confirmation-feedback-'),
      password: '',
      passwordConfirmation: '',
    };
  },
  computed: {
    confirmationClass(): string {
      if (!this.passwordConfirmation) return '';
      return this.password === this.passwordConfirmation
        ? 'is-valid'
        : 'is-invalid';
    },
  },
});
</script>

<style lang="scss">
.password-reset-form .form-control.is-valid,
.password-reset-form .form-control.is-invalid {
  padding-right: 4rem;
  background-position: right 2.5rem center;
}
</style>
