<template>
  <div class="container-fluid px-3 px-md-5 py-4 py-md-5">
    <div class="card mx-auto">
      <h5 class="card-header h2-md">{{ T.passwordResetRequestTitle }}</h5>
      <form class="card-body" @submit.prevent="onSubmit">
        <div class="form-group">
          <h5 class="card-title">{{ T.profileEmail }}</h5>
          <input
            ref="emailInput"
            v-model.trim="email"
            type="email"
            name="email"
            class="form-control"
            required
          />
        </div>
        <button type="submit" class="btn btn-primary form-control">
          {{ T.wordsSend }}
        </button>
      </form>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import T from '../../lang';

export default defineComponent({
  name: 'PasswordRecover',
  data() {
    return {
      T,
      email: '',
    };
  },
  methods: {
    onSubmit(): void {
      const email = this.email.trim();
      if (!email) {
        return;
      }
      const emailInput = this.$refs.emailInput as HTMLInputElement | undefined;
      if (
        emailInput &&
        typeof emailInput.checkValidity === 'function' &&
        !emailInput.checkValidity()
      ) {
        if (typeof emailInput.reportValidity === 'function') {
          emailInput.reportValidity();
        }
        return;
      }
      this.$emit('forgot-password', email);
    },
  },
});
</script>

<style scoped>
.card {
  max-width: 500px;
}

.card-header {
  font-size: 1.5rem;
}

@media (min-width: 768px) {
  .card-header {
    font-size: 1.5rem;
  }
}
</style>
