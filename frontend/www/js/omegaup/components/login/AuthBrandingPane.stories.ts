import { Meta, StoryObj } from '@storybook/vue';

import '../../../../sass/base/_variables.scss';
import AuthBrandingPane from './AuthBrandingPane.vue';

const meta: Meta<typeof AuthBrandingPane> = {
  component: AuthBrandingPane,
  title: 'Components/Login/AuthBrandingPane',
  render: () => ({
    components: { AuthBrandingPane },
    template: `
      <div style="max-width: 380px">
        <auth-branding-pane style="min-height: 360px"></auth-branding-pane>
      </div>
    `,
  }),
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
