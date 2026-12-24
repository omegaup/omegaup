<template>
  <div>
    <button
      type="button"
      class="btn btn-link p-0 mb-3 role-details-link"
      data-role-back
      @click="$emit('back')"
    >
      <font-awesome-icon icon="arrow-left" class="mr-1" />
      {{ T.roleCatalogBackToRoles }}
    </button>

    <div class="card mb-3">
      <div
        class="card-body d-flex flex-wrap justify-content-between align-items-center"
      >
        <div class="mr-3">
          <h2 class="h4 mb-1" data-role-name>{{ role.name }}</h2>
          <p class="text-muted mb-0">{{ role.description }}</p>
        </div>
        <div class="d-flex">
          <div class="text-center px-3">
            <div class="h4 mb-0" data-stat-permissions>
              {{ role.permissions_count }}
            </div>
            <small class="text-muted">{{
              T.roleCatalogColumnPermissions
            }}</small>
          </div>
          <div class="text-center px-3">
            <div class="h4 mb-0" data-stat-users>{{ role.users_count }}</div>
            <small class="text-muted">{{ T.roleCatalogColumnUsers }}</small>
          </div>
          <div class="text-center px-3">
            <div class="h4 mb-0" data-stat-groups>{{ role.groups_count }}</div>
            <small class="text-muted">{{ T.roleCatalogColumnGroups }}</small>
          </div>
        </div>
      </div>
    </div>

    <ul class="nav nav-tabs">
      <li class="nav-item">
        <a
          href="#"
          class="nav-link"
          :class="{ active: activeTab === 'permissions' }"
          data-tab="permissions"
          @click.prevent="activeTab = 'permissions'"
        >
          {{ T.roleCatalogColumnPermissions }}
          <span class="badge badge-secondary">{{ permissions.length }}</span>
        </a>
      </li>
      <li class="nav-item">
        <a
          href="#"
          class="nav-link"
          :class="{ active: activeTab === 'assignments' }"
          data-tab="assignments"
          @click.prevent="activeTab = 'assignments'"
        >
          {{ T.roleCatalogAssignments }}
          <span class="badge badge-secondary">{{
            role.users_count + role.groups_count
          }}</span>
        </a>
      </li>
    </ul>

    <div v-if="activeTab === 'permissions'" class="card border-top-0">
      <div class="card-body">
        <input
          v-model="filter"
          type="search"
          class="form-control mb-3"
          data-permission-filter
          :placeholder="T.roleCatalogFilterPermissions"
          :aria-label="T.roleCatalogFilterPermissions"
        />

        <div class="mb-3">
          <button
            v-for="option in typeOptions"
            :key="option.type"
            type="button"
            class="btn btn-sm mr-2 mb-1"
            :class="
              typeFilter === option.type
                ? 'btn-primary'
                : 'btn-outline-secondary'
            "
            :data-type-filter="option.type"
            @click="typeFilter = option.type"
          >
            {{ option.label }} &middot; {{ option.count }}
          </button>
        </div>

        <p v-if="groups.length === 0" class="text-muted mb-0">
          {{ T.roleCatalogNoPermissions }}
        </p>
        <section
          v-for="group in groups"
          :key="group.type"
          class="mb-4"
          :data-permission-group="group.type"
        >
          <h3 class="h5 mb-0">
            {{ group.title }}
            <span class="badge badge-secondary">{{ group.matchingCount }}</span>
          </h3>
          <p class="small text-muted">{{ group.description }}</p>
          <ul class="list-group">
            <li
              v-for="permission in group.items"
              :key="permission.permission_id"
              class="list-group-item"
              data-permission-row
            >
              <code>{{ permission.name }}</code>
              <div class="small text-muted">{{ permission.description }}</div>
            </li>
          </ul>
          <button
            v-if="group.hidden > 0"
            type="button"
            class="btn btn-link btn-sm px-0 role-details-link"
            :data-show-more="group.type"
            @click="toggle(group.type)"
          >
            {{
              group.expanded
                ? T.roleCatalogShowLess
                : ui.formatString(T.roleCatalogShowMore, {
                    count: group.hidden,
                  })
            }}
          </button>
        </section>
      </div>
    </div>

    <omegaup-admin-role-assignments
      v-else
      :users-count="role.users_count"
      :groups-count="role.groups_count"
      :assignments="assignments"
      :total-rows="assignmentsTotal"
      :loading="assignmentsLoading"
      @load="$emit('load-assignments', $event)"
    ></omegaup-admin-role-assignments>

    <p v-if="activeTab === 'permissions'" class="small text-muted mt-3">
      {{ T.roleCatalogPermissionNamesNote }}
    </p>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import type { PropType } from 'vue';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { library } from '@fortawesome/fontawesome-svg-core';
import T from '../../lang';
import * as ui from '../../ui';
import type { types } from '../../api_types';
import admin_RoleAssignments from './RoleAssignments.vue';

library.add(faArrowLeft);

const PREVIEW_LIMIT = 6;

type PermissionType = 'entrypoint' | 'endpoint' | 'capability';

interface PermissionGroup {
  type: PermissionType;
  title: string;
  description: string;
  items: types.RolePermission[];
  matchingCount: number;
  hidden: number;
  expanded: boolean;
}

export default defineComponent({
  name: 'AdminRoleDetails',
  components: {
    'font-awesome-icon': FontAwesomeIcon,
    'omegaup-admin-role-assignments': admin_RoleAssignments,
  },
  props: {
    role: {
      type: Object as PropType<types.RoleSummary>,
      required: true,
    },
    permissions: {
      type: Array as PropType<types.RolePermission[]>,
      default: () => [],
    },
    assignments: {
      type: Array as PropType<types.RoleAssignment[]>,
      default: () => [],
    },
    assignmentsTotal: {
      type: Number,
      default: 0,
    },
    assignmentsLoading: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      T,
      ui,
      filter: '',
      typeFilter: 'all' as PermissionType | 'all',
      expanded: {} as Record<string, boolean>,
      activeTab: 'permissions' as 'permissions' | 'assignments',
    };
  },
  computed: {
    typeOptions(): {
      type: PermissionType | 'all';
      label: string;
      count: number;
    }[] {
      return [
        {
          type: 'all',
          label: T.roleCatalogFilterAll,
          count: this.permissions.length,
        },
        {
          type: 'entrypoint',
          label: T.roleCatalogPages,
          count: this.countByType('entrypoint'),
        },
        {
          type: 'endpoint',
          label: T.roleCatalogApis,
          count: this.countByType('endpoint'),
        },
        {
          type: 'capability',
          label: T.roleCatalogCapabilities,
          count: this.countByType('capability'),
        },
      ];
    },
    groups(): PermissionGroup[] {
      const query = this.filter.trim().toLowerCase();
      const definitions: {
        type: PermissionType;
        title: string;
        description: string;
      }[] = [
        {
          type: 'entrypoint',
          title: T.roleCatalogPages,
          description: T.roleCatalogPagesDescription,
        },
        {
          type: 'endpoint',
          title: T.roleCatalogApis,
          description: T.roleCatalogApisDescription,
        },
        {
          type: 'capability',
          title: T.roleCatalogCapabilities,
          description: T.roleCatalogCapabilitiesDescription,
        },
      ];
      return definitions
        .filter(
          (definition) =>
            this.typeFilter === 'all' || this.typeFilter === definition.type,
        )
        .map((definition) => {
          const matching = this.permissions.filter(
            (permission) =>
              permission.resource_type === definition.type &&
              (!query ||
                permission.name.toLowerCase().includes(query) ||
                permission.description.toLowerCase().includes(query)),
          );
          const isExpanded = this.expanded[definition.type] === true;
          return {
            ...definition,
            items: isExpanded ? matching : matching.slice(0, PREVIEW_LIMIT),
            matchingCount: matching.length,
            hidden: Math.max(0, matching.length - PREVIEW_LIMIT),
            expanded: isExpanded,
          };
        })
        .filter((group) => group.matchingCount > 0);
    },
  },
  methods: {
    countByType(type: PermissionType): number {
      return this.permissions.filter(
        (permission) => permission.resource_type === type,
      ).length;
    },
    toggle(type: PermissionType): void {
      this.$set(this.expanded, type, !this.expanded[type]);
    },
  },
});
</script>

<style lang="scss" scoped>
.role-details-link {
  &:hover,
  &:focus {
    text-decoration: none;
  }

  &:focus {
    box-shadow: none;
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
    border-radius: 0.2rem;
  }
}
</style>
