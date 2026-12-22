import { StoryObj, Meta } from '@storybook/vue';
import FollowButton from './FollowButton.vue';

const meta: Meta<typeof FollowButton> = {
  component: FollowButton,
  title: 'Components/User/FollowButton',
};

export default meta;

type Story = StoryObj<typeof meta>;

const render: Story['render'] = (args) => ({
  components: { 'omegaup-user-follow-button': FollowButton },
  props: Object.keys(args),
  methods: {
    // Pretend the API call succeeded, so the button and counter update.
    onFollowChange(request: { onSuccess: () => void }): void {
      request.onSuccess();
    },
  },
  template: `
    <div class="card p-3" style="max-width: 18rem">
      <omegaup-user-follow-button
        v-bind="$props"
        @follow="onFollowChange"
        @unfollow="onFollowChange"
      />
    </div>`,
});

export const NotFollowing: Story = {
  args: {
    username: 'omegaup',
    isFollowing: false,
    followersCount: 12,
    followingCount: 5,
    isLoggedIn: true,
    isOwnProfile: false,
  },
  render,
};

export const Following: Story = {
  args: {
    ...NotFollowing.args,
    isFollowing: true,
  },
  render,
};

export const OwnProfile: Story = {
  args: {
    ...NotFollowing.args,
    isOwnProfile: true,
  },
  render,
};

export const LoggedOut: Story = {
  args: {
    ...NotFollowing.args,
    isLoggedIn: false,
  },
  render,
};
