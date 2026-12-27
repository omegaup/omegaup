<template>
  <div class="card">
    <h2 class="card-header">{{ T.passwordResetResetTitle }}</h2>
    <div class="card-body">
      <form>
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
          <omegaup-password-confirmation
            :id="confirmationId"
            v-model="passwordConfirmation"
            :password="password"
            name="password_confirmation"
          />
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
import omegaup_PasswordConfirmation from '../common/PasswordConfirmation.vue';
import omegaup_PasswordInput from '../common/PasswordInput.vue';

export default defineComponent({
  name: 'PasswordReset',
  components: {
    'omegaup-password-confirmation': omegaup_PasswordConfirmation,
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
      password: '',
      passwordConfirmation: '',
    };
  },
});
</script>
