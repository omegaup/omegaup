import admin_RoleCatalog from '../components/admin/RoleCatalog.vue';
import { OmegaUp } from '../omegaup';
import Vue from 'vue';
import { types } from '../api_types';
import * as api from '../api';
import * as ui from '../ui';
import { AccessLevel } from './operations_modules';

function getRoleFromHash(): string {
  return decodeURIComponent(window.location.hash.substring(1));
}

function clearRoleFromUrl(): void {
  history.pushState(
    null,
    '',
    `${window.location.pathname}${window.location.search}`,
  );
}

OmegaUp.on('ready', () => {
  const payload = types.payloadParsers.RolesCatalogPayload();

  const roleCatalog = new Vue({
    el: '#main-container',
    components: {
      'omegaup-admin-role-catalog': admin_RoleCatalog,
    },
    data: () => ({
      roles: [] as types.RoleSummary[],
      loading: true,
      selectedRole: '',
      details: null as types.RoleDetails | null,
      detailsLoading: false,
    }),
    render: function (createElement) {
      return createElement('omegaup-admin-role-catalog', {
        props: {
          accessLevel: payload.accessLevel as AccessLevel,
          roles: this.roles,
          loading: this.loading,
          selectedRole: this.selectedRole,
          details: this.details,
          detailsLoading: this.detailsLoading,
        },
        on: {
          'select-role': (name: string) => {
            window.location.hash = encodeURIComponent(name);
          },
          'clear-role': () => {
            clearRoleFromUrl();
            syncSelectedRole();
          },
        },
      });
    },
  });

  function syncSelectedRole(): void {
    const name = getRoleFromHash();
    if (name === roleCatalog.selectedRole) {
      return;
    }
    roleCatalog.selectedRole = name;
    roleCatalog.details = null;
    if (!name) {
      roleCatalog.detailsLoading = false;
      return;
    }
    roleCatalog.detailsLoading = true;
    api.Admin.getRoleDetails({ role: name })
      .then((response) => {
        if (roleCatalog.selectedRole !== name) {
          return;
        }
        roleCatalog.details = response;
        roleCatalog.detailsLoading = false;
      })
      .catch((error) => {
        ui.apiError(error);
        if (roleCatalog.selectedRole === name) {
          roleCatalog.detailsLoading = false;
          clearRoleFromUrl();
          syncSelectedRole();
        }
      });
  }

  window.addEventListener('hashchange', syncSelectedRole);
  window.addEventListener('popstate', syncSelectedRole);
  api.Admin.getRoles({})
    .then((response) => {
      roleCatalog.roles = response.roles;
      roleCatalog.loading = false;
    })
    .catch((error) => {
      ui.apiError(error);
      roleCatalog.loading = false;
    });
  syncSelectedRole();
});
