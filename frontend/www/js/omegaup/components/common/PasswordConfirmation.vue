<template>
  <div class="password-confirmation">
    <omegaup-password-input
      v-bind="$attrs"
      :value="value"
      :input-class="confirmationClass"
      :aria-describedby="feedbackId"
      :aria-invalid="confirmationClass === 'is-invalid' ? 'true' : 'false'"
      autocomplete="new-password"
      @input="$emit('input', $event)"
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
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import uniqueId from 'lodash/uniqueId';
import T from '../../lang';
import omegaup_PasswordInput from './PasswordInput.vue';

export default defineComponent({
  name: 'PasswordConfirmation',
  components: {
    'omegaup-password-input': omegaup_PasswordInput,
  },
  inheritAttrs: false,
  props: {
    value: { type: String, required: true },
    password: { type: String, required: true },
  },
  data() {
    return { T, feedbackId: uniqueId('password-confirmation-feedback-') };
  },
  computed: {
    confirmationClass(): string {
      if (!this.value) return '';
      return this.password === this.value ? 'is-valid' : 'is-invalid';
    },
  },
});
</script>

<style lang="scss">
.password-confirmation .form-control.is-valid,
.password-confirmation .form-control.is-invalid {
  padding-right: 4rem;
  background-position: right 2.5rem center;
}
</style>
