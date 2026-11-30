<template>
  <div class="card">
    <div class="card-header">
      <h4 class="card-title mb-0">{{ T.contestCertificatesGenerate }}</h4>
    </div>
    <div class="card-body px-2 px-sm-4">
      <label>{{ T.contestCertificatesCutoff }}</label>
      <input
        v-model="certificateCutoff"
        :disabled="
          certificatesDetails.certificatesStatus === 'queued' ||
          certificatesDetails.certificatesStatus === 'generated'
        "
        class="form-control"
        type="text"
        required="required"
      />
      <p class="help-block">
        {{ T.contestCertificatesCutoffHelp }}
      </p>
      <button
        :disabled="
          certificatesDetails.certificatesStatus === 'queued' ||
          certificatesDetails.certificatesStatus === 'generated'
        "
        type="button"
        class="btn btn-primary d-block mx-auto"
        data-toggle="modal"
        data-target=".modal"
        data-button-generate
      >
        {{ T.contestCertificatesGenerate }}
      </button>
      <div class="modal fade" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-body">
              {{ T.contestCertificatesConfirmGenerate }}
              <div class="d-flex justify-content-around mt-4">
                <button
                  type="button"
                  class="btn btn-secondary"
                  data-dismiss="modal"
                  data-button-close
                >
                  {{ T.wordsClose }}
                </button>
                <button
                  type="button"
                  class="btn btn-primary"
                  data-dismiss="modal"
                  data-button-confirm
                  @click="$emit('generate', certificateCutoff)"
                >
                  {{ T.wordsConfirm }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import type { PropType } from 'vue';
import { types } from '../../api_types';
import T from '../../lang';

export default defineComponent({
  name: 'Certificates',
  props: {
    certificatesDetails: {
      type: Object as PropType<types.ContestCertificatesAdminDetails>,
      required: true,
    },
  },
  data() {
    return {
      T,
      certificateCutoff: this.certificatesDetails.certificateCutoff,
    };
  },
});
</script>
