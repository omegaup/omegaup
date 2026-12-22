<template>
  <div data-follow>
    <div class="mb-3 text-center">
      <a
        href="#"
        class="follow-count"
        data-following-count
        @click.prevent="$emit('show-list', 'following')"
      >
        <strong>{{ followingCount }}</strong>
        {{ T.profileFollowing }}
      </a>
      <span class="mx-2 text-muted">|</span>
      <a
        href="#"
        class="follow-count"
        data-followers-count
        @click.prevent="$emit('show-list', 'followers')"
      >
        <strong>{{ currentFollowersCount }}</strong>
        {{ T.profileFollowers }}
      </a>
    </div>
    <button
      v-if="canFollow"
      class="btn btn-block mb-3"
      :class="followButtonClass"
      data-follow-button
      @click="toggleFollow"
    >
      {{ followButtonLabel }}
    </button>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import T from '../../lang';
import * as ui from '../../ui';

export default defineComponent({
  name: 'UserFollowButton',
  props: {
    username: {
      type: String,
      required: true,
    },
    isFollowing: {
      type: Boolean,
      default: false,
    },
    followersCount: {
      type: Number,
      default: 0,
    },
    followingCount: {
      type: Number,
      default: 0,
    },
    isLoggedIn: {
      type: Boolean,
      default: false,
    },
    isOwnProfile: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['follow', 'unfollow', 'show-list'],
  data() {
    return {
      T,
      currentIsFollowing: this.isFollowing,
      currentFollowersCount: this.followersCount,
    };
  },
  computed: {
    canFollow(): boolean {
      return this.isLoggedIn && !this.isOwnProfile;
    },
    followButtonLabel(): string {
      return this.currentIsFollowing ? T.profileFollowing : T.profileFollow;
    },
    followButtonClass(): string {
      return this.currentIsFollowing ? 'btn-outline-primary' : 'btn-primary';
    },
  },
  watch: {
    isFollowing(newValue: boolean): void {
      this.currentIsFollowing = newValue;
    },
    followersCount(newValue: number): void {
      this.currentFollowersCount = newValue;
    },
  },
  methods: {
    toggleFollow(): void {
      if (this.currentIsFollowing) {
        this.$emit('unfollow', {
          username: this.username,
          onSuccess: () => {
            this.currentIsFollowing = false;
            this.currentFollowersCount -= 1;
            ui.success(T.profileUnfollowSuccess);
          },
        });
        return;
      }
      this.$emit('follow', {
        username: this.username,
        onSuccess: () => {
          this.currentIsFollowing = true;
          this.currentFollowersCount += 1;
          ui.success(T.profileFollowSuccess);
        },
      });
    },
  },
});
</script>

<style scoped>
.follow-count {
  color: inherit;
  text-decoration: none;
}

.follow-count:hover {
  text-decoration: underline;
}
</style>
