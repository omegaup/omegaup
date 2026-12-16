import { Meta, StoryObj } from '@storybook/vue';

import '../../../../sass/base/_variables.scss';
import T from '../../lang';
import AuthTabs, { AvailableTabs } from './AuthTabs.vue';

const meta: Meta<typeof AuthTabs> = {
  component: AuthTabs,
  title: 'Components/Login/AuthTabs',
  parameters: {
    controls: { disable: true },
  },
  render: (args) => ({
    components: { AuthTabs },
    data: () => ({
      activeTab: args.activeTab ?? AvailableTabs.Login,
      AvailableTabs,
      T,
    }),
    template: `
      <div style="max-width: 36rem">
        <auth-tabs
          :active-tab="activeTab"
          @change-tab="activeTab = $event"
        ></auth-tabs>
        <div
          id="tabpanel-login"
          role="tabpanel"
          aria-labelledby="tab-login"
          :hidden="activeTab !== AvailableTabs.Login"
          tabindex="0"
        >
          {{ T.loginHeader }}
        </div>
        <div
          id="tabpanel-signup"
          role="tabpanel"
          aria-labelledby="tab-signup"
          :hidden="activeTab !== AvailableTabs.Signup"
          tabindex="0"
        >
          {{ T.loginSignupHeader }}
        </div>
      </div>
    `,
  }),
};

export default meta;

type Story = StoryObj<typeof meta>;

export const LoginActive: Story = {
  args: { activeTab: AvailableTabs.Login },
};

export const SignupActive: Story = {
  args: { activeTab: AvailableTabs.Signup },
};
