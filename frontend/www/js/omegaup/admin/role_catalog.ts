import admin_RoleCatalog from '../components/admin/RoleCatalog.vue';
import { OmegaUp } from '../omegaup';
import Vue from 'vue';
import { types } from '../api_types';
import * as api from '../api';
import * as ui from '../ui';
import { AccessLevel } from './operations_modules';

OmegaUp.on('ready', () => {
  const payload = types.payloadParsers.RolesCatalogPayload();

  new Vue({
    el: '#main-container',
    components: {
      'omegaup-admin-role-catalog': admin_RoleCatalog,
    },
    data: () => ({
      roles: [] as types.RoleSummary[],
      loading: true,
    }),
    mounted() {
      api.Admin.getRoles({})
        .then((response) => {
          this.roles = response.roles;
          this.loading = false;
        })
        .catch((error) => {
          ui.apiError(error);
          this.loading = false;
        });
    },
    render: function (createElement) {
      return createElement('omegaup-admin-role-catalog', {
        props: {
          accessLevel: payload.accessLevel as AccessLevel,
          roles: this.roles,
          loading: this.loading,
        },
      });
    },
  });
});
