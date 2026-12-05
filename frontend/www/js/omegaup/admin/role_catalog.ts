import admin_RoleCatalog from '../components/admin/RoleCatalog.vue';
import { OmegaUp } from '../omegaup';
import Vue from 'vue';
import { types } from '../api_types';
import { AccessLevel } from './operations_modules';

OmegaUp.on('ready', () => {
  const payload = types.payloadParsers.RolesCatalogPayload();

  new Vue({
    el: '#main-container',
    components: {
      'omegaup-admin-role-catalog': admin_RoleCatalog,
    },
    render: function (createElement) {
      return createElement('omegaup-admin-role-catalog', {
        props: {
          accessLevel: payload.accessLevel as AccessLevel,
          roles: payload.roles,
        },
      });
    },
  });
});
