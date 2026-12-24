<template>
  <omegaup-admin-layout
    :access-level="accessLevel"
    :current-module="currentModuleLabel"
    active-path="/admin/roles/"
    :in-dashboard="false"
  >
    <template v-if="selectedRole">
      <p
        v-if="detailsLoading || !details"
        class="text-muted"
        data-details-loading
      >
        {{ T.roleCatalogLoadingDetails }}
      </p>
      <omegaup-admin-role-details
        v-else
        :role="details.role"
        :permissions="details.permissions"
        :assignments="assignments"
        :assignments-total="assignmentsTotal"
        :assignments-loading="assignmentsLoading"
        @back="$emit('clear-role')"
        @load-assignments="$emit('load-assignments', $event)"
      ></omegaup-admin-role-details>
    </template>
    <template v-else>
      <h1 class="h3 mb-1">{{ T.omegaupTitleAdminRoles }}</h1>
      <p class="text-muted">{{ T.roleCatalogDescription }}</p>

      <div class="card">
        <div class="card-body">
          <div class="d-flex flex-wrap align-items-center mb-3">
            <input
              v-model="filter"
              type="search"
              class="form-control role-catalog-search mr-3"
              data-role-filter
              :placeholder="T.roleCatalogSearchRole"
              :aria-label="T.roleCatalogSearchRole"
            />
            <span class="badge badge-secondary" data-roles-count>{{
              rolesCountLabel
            }}</span>
          </div>

          <p v-if="filteredRoles.length === 0" class="text-muted mb-0">
            {{ T.roleCatalogNoRoles }}
          </p>
          <div v-else class="table-responsive">
            <table class="table table-hover mb-0">
              <thead>
                <tr>
                  <th scope="col">{{ T.roleCatalogColumnRole }}</th>
                  <th scope="col" class="text-center">
                    {{ T.roleCatalogColumnUsers }}
                  </th>
                  <th scope="col" class="text-center">
                    {{ T.roleCatalogColumnGroups }}
                  </th>
                  <th scope="col" class="text-center">
                    {{ T.roleCatalogColumnPermissions }}
                  </th>
                  <th scope="col"></th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="role in filteredRoles"
                  :key="role.role_id"
                  data-role-row
                >
                  <td>
                    <strong>{{ role.name }}</strong>
                    <div class="small text-muted">{{ role.description }}</div>
                  </td>
                  <td class="text-center align-middle">
                    {{ role.users_count }}
                  </td>
                  <td class="text-center align-middle">
                    {{ role.groups_count }}
                  </td>
                  <td class="text-center align-middle">
                    {{ role.permissions_count }}
                  </td>
                  <td class="text-right align-middle">
                    <button
                      type="button"
                      class="btn btn-sm btn-outline-primary"
                      data-role-details
                      :disabled="role.permissions_count === 0"
                      @click="$emit('select-role', role.name)"
                    >
                      {{ T.roleCatalogViewDetails }}
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <p class="small text-muted mt-3">{{ T.roleCatalogReadOnlyNote }}</p>
    </template>
  </omegaup-admin-layout>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import type { PropType } from 'vue';
import T from '../../lang';
import * as ui from '../../ui';
import type { types } from '../../api_types';
import admin_AdminLayout from './AdminLayout.vue';
import admin_RoleDetails from './RoleDetails.vue';
import { AccessLevel } from '../../admin/operations_modules';

export default defineComponent({
  name: 'AdminRoleCatalog',
  components: {
    'omegaup-admin-layout': admin_AdminLayout,
    'omegaup-admin-role-details': admin_RoleDetails,
  },
  props: {
    accessLevel: {
      type: String as PropType<AccessLevel>,
      default: AccessLevel.Support,
    },
    roles: {
      type: Array as PropType<types.RoleSummary[]>,
      default: () => [],
    },
    selectedRole: {
      type: String,
      default: '',
    },
    details: {
      type: Object as PropType<types.RoleDetails | null>,
      default: null,
    },
    detailsLoading: {
      type: Boolean,
      default: false,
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
      filter: '',
    };
  },
  computed: {
    currentModuleLabel(): string {
      return this.selectedRole
        ? `${T.omegaupTitleAdminRoles} / ${this.selectedRole}`
        : T.omegaupTitleAdminRoles;
    },
    filteredRoles(): types.RoleSummary[] {
      const query = this.filter.trim().toLowerCase();
      if (!query) {
        return this.roles;
      }
      return this.roles.filter(
        (role) =>
          role.name.toLowerCase().includes(query) ||
          role.description.toLowerCase().includes(query),
      );
    },
    rolesCountLabel(): string {
      return ui.formatString(T.roleCatalogRolesCount, {
        count: this.filteredRoles.length,
      });
    },
  },
});
</script>

<style lang="scss" scoped>
.role-catalog-search {
  max-width: 22rem;
}
</style>
