<template>
  <div class="card border-top-0">
    <div class="card-body">
      <div class="btn-group mb-3" role="group">
        <button
          v-for="option in typeOptions"
          :key="option.type"
          type="button"
          class="btn btn-sm"
          :class="
            assignmentType === option.type
              ? 'btn-primary'
              : 'btn-outline-secondary'
          "
          :data-assignment-type="option.type"
          @click="setType(option.type)"
        >
          {{ option.label }} &middot; {{ option.count }}
        </button>
      </div>

      <input
        v-model="query"
        type="search"
        class="form-control mb-3"
        data-assignment-filter
        :placeholder="filterPlaceholder"
        :aria-label="filterPlaceholder"
        @input="onQueryInput"
      />

      <p v-if="loading" class="text-muted mb-0" data-assignments-loading>
        {{ T.roleCatalogAssignmentsLoading }}
      </p>
      <p
        v-else-if="assignments.length === 0"
        class="text-muted mb-0"
        data-assignments-empty
      >
        {{ T.roleCatalogAssignmentsEmpty }}
      </p>
      <div v-else class="table-responsive">
        <table class="table table-hover mb-0">
          <thead>
            <tr>
              <th scope="col">{{ nameColumn }}</th>
              <th scope="col">{{ T.roleCatalogAssignmentResource }}</th>
              <th scope="col">{{ T.roleCatalogAssignmentAlias }}</th>
              <th scope="col">{{ T.roleCatalogAssignmentAcl }}</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(assignment, index) in assignments"
              :key="`${assignment.acl_id}-${assignment.name}-${index}`"
              data-assignment-row
            >
              <td>{{ assignment.name }}</td>
              <td>{{ assignment.resource_type }}</td>
              <td>{{ assignment.resource_alias || '—' }}</td>
              <td>{{ assignment.acl_id }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div
        v-if="totalRows > 0"
        class="d-flex flex-wrap justify-content-between align-items-center mt-3"
        data-assignments-pagination
      >
        <span class="small text-muted" data-assignments-range>{{
          rangeLabel
        }}</span>
        <div class="d-flex align-items-center">
          <label class="small text-muted mb-0 mr-3 d-flex align-items-center">
            <span class="mr-2">{{ T.roleCatalogAssignmentsPerPage }}</span>
            <select
              class="custom-select custom-select-sm w-auto"
              data-assignments-page-size
              @change="onPageSizeChange"
            >
              <option
                v-for="size in pageSizes"
                :key="size"
                :value="size"
                :selected="size === pageSize"
              >
                {{ size }}
              </option>
            </select>
          </label>
          <button
            type="button"
            class="btn btn-sm btn-outline-secondary"
            data-assignments-prev
            :disabled="page <= 1 || loading"
            @click="goToPage(page - 1)"
          >
            {{ T.roleCatalogAssignmentsPrevious }}
          </button>
          <span class="small mx-2" data-assignments-page>{{ pageLabel }}</span>
          <button
            type="button"
            class="btn btn-sm btn-outline-secondary"
            data-assignments-next
            :disabled="page >= totalPages || loading"
            @click="goToPage(page + 1)"
          >
            {{ T.roleCatalogAssignmentsNext }}
          </button>
        </div>
      </div>

      <p class="small text-muted mt-3 mb-0">
        {{ T.roleCatalogAssignmentsNote }}
      </p>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import type { PropType } from 'vue';
import T from '../../lang';
import * as ui from '../../ui';
import type { types } from '../../api_types';

type AssignmentType = 'user' | 'group';

const QUERY_DELAY_MS = 300;

export default defineComponent({
  name: 'AdminRoleAssignments',
  props: {
    usersCount: {
      type: Number,
      default: 0,
    },
    groupsCount: {
      type: Number,
      default: 0,
    },
    assignments: {
      type: Array as PropType<types.RoleAssignment[]>,
      default: () => [],
    },
    totalRows: {
      type: Number,
      default: 0,
    },
    loading: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      T,
      assignmentType: 'user' as AssignmentType,
      query: '',
      page: 1,
      pageSize: 20,
      pageSizes: [20, 50, 100],
      timer: 0,
    };
  },
  computed: {
    typeOptions(): { type: AssignmentType; label: string; count: number }[] {
      return [
        {
          type: 'user',
          label: T.roleCatalogColumnUsers,
          count: this.usersCount,
        },
        {
          type: 'group',
          label: T.roleCatalogColumnGroups,
          count: this.groupsCount,
        },
      ];
    },
    nameColumn(): string {
      return this.assignmentType === 'user'
        ? T.roleCatalogAssignmentUser
        : T.roleCatalogAssignmentGroup;
    },
    filterPlaceholder(): string {
      return this.assignmentType === 'user'
        ? T.roleCatalogAssignmentsFilterUser
        : T.roleCatalogAssignmentsFilterGroup;
    },
    totalPages(): number {
      return Math.max(1, Math.ceil(this.totalRows / this.pageSize));
    },
    rangeLabel(): string {
      const offset = (this.page - 1) * this.pageSize;
      return ui.formatString(T.roleCatalogAssignmentsShowing, {
        from: this.totalRows === 0 ? 0 : offset + 1,
        to: Math.min(this.totalRows, offset + this.assignments.length),
        total: this.totalRows,
      });
    },
    pageLabel(): string {
      return ui.formatString(T.roleCatalogAssignmentsPage, {
        page: this.page,
        total: this.totalPages,
      });
    },
  },
  created(): void {
    this.emitLoad();
  },
  beforeDestroy(): void {
    window.clearTimeout(this.timer);
  },
  methods: {
    emitLoad(): void {
      this.$emit('load', {
        assignmentType: this.assignmentType,
        query: this.query.trim(),
        page: this.page,
        pageSize: this.pageSize,
      });
    },
    setType(type: AssignmentType): void {
      if (type === this.assignmentType) {
        return;
      }
      window.clearTimeout(this.timer);
      this.assignmentType = type;
      this.query = '';
      this.page = 1;
      this.emitLoad();
    },
    onQueryInput(): void {
      window.clearTimeout(this.timer);
      this.timer = window.setTimeout(() => {
        this.page = 1;
        this.emitLoad();
      }, QUERY_DELAY_MS);
    },
    onPageSizeChange(event: Event): void {
      this.pageSize = Number((event.target as HTMLSelectElement).value);
      this.page = 1;
      this.emitLoad();
    },
    goToPage(page: number): void {
      if (page < 1 || page > this.totalPages) {
        return;
      }
      this.page = page;
      this.emitLoad();
    },
  },
});
</script>
