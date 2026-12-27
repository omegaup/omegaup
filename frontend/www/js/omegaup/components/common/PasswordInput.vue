<template>
  <div class="password-input-wrapper">
    <input
      v-bind="$attrs"
      :value="value"
      :type="showPassword ? 'text' : 'password'"
      :name="name"
      :class="['form-control', inputClass]"
      :tabindex="tabindex"
      :autocomplete="autocomplete"
      :size="size"
      :required="required"
      @input="$emit('input', $event.target.value)"
    />
    <button
      type="button"
      class="password-toggle-btn"
      :aria-label="
        showPassword ? T.passwordHidePassword : T.passwordShowPassword
      "
      :title="showPassword ? T.passwordHidePassword : T.passwordShowPassword"
      @click="togglePasswordVisibility"
    >
      <font-awesome-icon :icon="['fas', showPassword ? 'eye-slash' : 'eye']" />
    </button>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import T from '../../lang';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';
import { library } from '@fortawesome/fontawesome-svg-core';

library.add(faEye, faEyeSlash);

export default defineComponent({
  name: 'PasswordInput',
  components: {
    FontAwesomeIcon,
  },
  inheritAttrs: false,
  props: {
    value: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      default: '',
    },
    inputClass: {
      type: String,
      default: '',
    },
    tabindex: {
      type: Number as PropType<number | null>,
      default: null,
    },
    autocomplete: {
      type: String,
      default: 'current-password',
    },
    size: {
      type: Number as PropType<number | null>,
      default: null,
    },
    required: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['input'],
  data() {
    return {
      T,
      showPassword: false,
    };
  },
  methods: {
    togglePasswordVisibility(): void {
      this.showPassword = !this.showPassword;
    },
  },
});
</script>

<style lang="scss" scoped>
.password-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;

  input {
    padding-right: 40px;
  }

  .password-toggle-btn {
    position: absolute;
    right: 8px;
    background: none;
    border: none;
    cursor: pointer;
    padding: 4px 8px;
    color: var(--password-toggle-btn-color);
    display: flex;
    align-items: center;
    justify-content: center;

    &:hover {
      color: var(--password-toggle-btn-color--hover);
    }

    &:focus {
      outline: none;
      color: var(--password-toggle-btn-color--hover);
    }
  }
}
</style>
