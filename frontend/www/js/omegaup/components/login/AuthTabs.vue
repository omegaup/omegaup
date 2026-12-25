<template>
  <!-- id-lint off -->
  <div
    class="auth-tabs"
    role="tablist"
    :aria-label="T.loginNative"
    @keydown.left.prevent="selectAdjacentTab"
    @keydown.right.prevent="selectAdjacentTab"
    @keydown.home.prevent="selectTab(AvailableTabs.Login, true)"
    @keydown.end.prevent="selectTab(AvailableTabs.Signup, true)"
  >
    <button
      id="tab-login"
      ref="loginTab"
      type="button"
      class="auth-tab"
      :class="{ active: activeTab === AvailableTabs.Login }"
      role="tab"
      :aria-selected="activeTab === AvailableTabs.Login ? 'true' : 'false'"
      aria-controls="tabpanel-login"
      :tabindex="activeTab === AvailableTabs.Login ? 0 : -1"
      @click="selectTab(AvailableTabs.Login)"
    >
      {{ T.omegaupTitleLogin }}
    </button>
    <button
      id="tab-signup"
      ref="signupTab"
      type="button"
      class="auth-tab"
      :class="{ active: activeTab === AvailableTabs.Signup }"
      role="tab"
      :aria-selected="activeTab === AvailableTabs.Signup ? 'true' : 'false'"
      aria-controls="tabpanel-signup"
      :tabindex="activeTab === AvailableTabs.Signup ? 0 : -1"
      @click="selectTab(AvailableTabs.Signup)"
    >
      {{ T.loginSignUp }}
    </button>
  </div>
  <!-- id-lint on -->
</template>

<script lang="ts">
import { Vue, Component, Prop } from 'vue-property-decorator';
import T from '../../lang';

export enum AvailableTabs {
  Login = 'login',
  Signup = 'signup',
}

@Component({
  name: 'omegaup-auth-tabs',
})
export default class AuthTabs extends Vue {
  @Prop({ default: AvailableTabs.Login }) activeTab!: AvailableTabs;

  T = T;
  AvailableTabs = AvailableTabs;

  selectAdjacentTab(): void {
    const nextTab =
      this.activeTab === AvailableTabs.Login
        ? AvailableTabs.Signup
        : AvailableTabs.Login;
    this.selectTab(nextTab, true);
  }

  selectTab(tab: AvailableTabs, moveFocus = false): void {
    this.$emit('change-tab', tab);
    if (!moveFocus) {
      return;
    }
    const targetRef =
      tab === AvailableTabs.Login ? this.$refs.loginTab : this.$refs.signupTab;
    this.$nextTick(() => {
      if (targetRef instanceof HTMLElement) {
        targetRef.focus();
      }
    });
  }
}
</script>

<style scoped lang="scss">
.auth-tabs {
  display: flex;
  gap: 24px;
  margin-bottom: 22px;
  border-bottom: 1.5px solid var(--login-tabs-border-color);

  .auth-tab {
    background: none;
    border: none;
    padding: 0 0 10px 0;
    font-size: 14.5px;
    font-weight: 500;
    color: var(--login-tab-inactive-color);
    cursor: pointer;
    position: relative;
    transition: color 0.15s ease;

    &.active {
      color: var(--login-tab-active-color);
      font-weight: 700;

      &::after {
        content: '';
        position: absolute;
        bottom: -1.5px;
        left: 0;
        right: 0;
        height: 3px;
        background-color: var(--login-tab-active-color);
        border-radius: 3px 3px 0 0;
      }
    }

    &:focus-visible {
      outline: 2px solid var(--login-tab-active-color);
      outline-offset: 3px;
    }

    &:hover:not(.active) {
      color: var(--login-tab-active-color);
    }
  }
}
</style>
