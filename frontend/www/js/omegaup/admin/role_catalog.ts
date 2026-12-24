import admin_RoleCatalog from '../components/admin/RoleCatalog.vue';
import { OmegaUp } from '../omegaup';
import Vue from 'vue';
import { types } from '../api_types';
import * as api from '../api';
import * as ui from '../ui';
import { AccessLevel } from './operations_modules';

interface AssignmentsParams {
  assignmentType: 'user' | 'group';
  query: string;
  page: number;
  pageSize: number;
}

function getRoleFromHash(): string {
  try {
    return decodeURIComponent(window.location.hash.substring(1));
  } catch {
    return '';
  }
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
      selectedRole: '',
      details: null as types.RoleDetails | null,
      detailsLoading: false,
      assignments: [] as types.RoleAssignment[],
      assignmentsTotal: 0,
      assignmentsLoading: false,
    }),
    render: function (createElement) {
      return createElement('omegaup-admin-role-catalog', {
        props: {
          accessLevel: payload.accessLevel as AccessLevel,
          roles: payload.roles,
          selectedRole: this.selectedRole,
          details: this.details,
          detailsLoading: this.detailsLoading,
          assignments: this.assignments,
          assignmentsTotal: this.assignmentsTotal,
          assignmentsLoading: this.assignmentsLoading,
        },
        on: {
          'select-role': (name: string) => {
            window.location.hash = encodeURIComponent(name);
          },
          'clear-role': () => {
            clearRoleFromUrl();
            syncSelectedRole();
          },
          'load-assignments': (params: AssignmentsParams) => {
            loadAssignments(params);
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
    resetAssignments();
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

  let assignmentsRequest = 0;

  function resetAssignments(): void {
    assignmentsRequest++;
    roleCatalog.assignments = [];
    roleCatalog.assignmentsTotal = 0;
    roleCatalog.assignmentsLoading = false;
  }

  function loadAssignments(params: AssignmentsParams): void {
    const request = ++assignmentsRequest;
    roleCatalog.assignmentsLoading = true;
    api.Admin.getRoleAssignments({
      role: roleCatalog.selectedRole,
      assignment_type: params.assignmentType,
      query: params.query,
      page: params.page,
      page_size: params.pageSize,
    })
      .then((response) => {
        if (request !== assignmentsRequest) {
          return;
        }
        roleCatalog.assignments = response.assignments;
        roleCatalog.assignmentsTotal = response.total_rows;
        roleCatalog.assignmentsLoading = false;
      })
      .catch((error) => {
        if (request !== assignmentsRequest) {
          return;
        }
        ui.apiError(error);
        roleCatalog.assignmentsLoading = false;
      });
  }

  window.addEventListener('hashchange', syncSelectedRole);
  window.addEventListener('popstate', syncSelectedRole);
  syncSelectedRole();
});
