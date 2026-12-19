<template>
  <div>
    <div class="container-fluid" data-feedback-code-mirror>
      <textarea
        v-show="false"
        ref="cm-editor"
        v-model="ensureTenLinesInSolution"
      ></textarea>
    </div>
    <div v-if="!readonly" class="container-fluid text-right py-2">
      <span data-pending-comments class="badge badge-secondary mx-2">
        {{
          ui.formatString(T.runDetailsPendingComments, {
            count: pendingFeedbackList.length,
          })
        }}
      </span>
      <button
        data-button-finish-review
        class="btn btn-primary mx-2"
        @click.prevent="showReviewPanel = !showReviewPanel"
      >
        {{ T.runDetailsFinishReview }}
      </button>
    </div>
    <div
      v-if="!readonly && showReviewPanel"
      class="container-fluid pb-3 text-left"
    >
      <textarea
        v-model="reviewSummary"
        data-review-summary
        class="form-control"
        rows="3"
        maxlength="1000"
        :placeholder="T.runDetailsReviewSummaryPlaceholder"
      ></textarea>
      <div class="text-right mt-2">
        <button
          data-button-submit-review
          class="btn btn-primary mx-2"
          :disabled="!canSubmitReview"
          @click.prevent="saveFeedbackList"
        >
          {{ T.runDetailsSubmitReview }}
        </button>
        <button
          data-button-cancel-review
          class="btn btn-secondary mx-2"
          @click.prevent="cancelReview"
        >
          {{ T.runDetailsFeedbackCancel }}
        </button>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
// TODO: Only display the gutters in the component if the logged-in user is an
// admin or teaching assistant.
import Vue, { ComponentOptions, defineComponent, PropType } from 'vue';
import T from '../../lang';
import * as ui from '../../ui';
import CodeMirror from 'codemirror';
import { EditorOptions, languageModeMap, modeList } from './CodeView.vue';
import Feedback, { ArenaCourseFeedback, FeedbackStatus } from './Feedback.vue';
import FeedbackThread from './FeedbackThread.vue';

const FeedbackClass = Vue.extend(
  (Feedback as unknown) as ComponentOptions<Vue>,
);
const FeedbackThreadClass = Vue.extend(
  (FeedbackThread as unknown) as ComponentOptions<Vue>,
);

for (const mode of modeList) {
  require(`codemirror/mode/${mode}/${mode}.js`);
}

export default defineComponent({
  name: 'FeedbackCodeView',
  props: {
    language: {
      type: String,
      default: 'cpp17-gcc',
    },
    value: {
      type: String,
      default: '',
    },
    readonly: {
      type: Boolean,
      default: true,
    },
    feedbackMap: {
      type: (Map as unknown) as PropType<Map<number, ArenaCourseFeedback>>,
      default: () => new Map<number, ArenaCourseFeedback>(),
    },
    feedbackThreadMap: {
      type: (Map as unknown) as PropType<Map<number, ArenaCourseFeedback>>,
      default: () => new Map<number, ArenaCourseFeedback>(),
    },
    currentUsername: {
      type: String,
      default: '',
    },
    currentUserClassName: {
      type: String,
      default: '',
    },
  },
  emits: ['submit-feedback-thread', 'save-feedback-list'],
  data() {
    return {
      T,
      ui,
      mode: languageModeMap[this.language] ?? languageModeMap['cpp17-gcc'],
      mapChangeTracker: 1,
      showReviewPanel: false,
      reviewSummary: '',
      reviewAwaitingRefresh: false,
    };
  },
  computed: {
    feedbackList(): ArenaCourseFeedback[] {
      if (!this.mapChangeTracker) {
        throw new Error('unreachable code');
      }
      return Array.from(this.feedbackMap.values());
    },
    pendingFeedbackList(): ArenaCourseFeedback[] {
      return this.feedbackList.filter(
        (feedback) => feedback.status !== FeedbackStatus.Saved,
      );
    },
    canSubmitReview(): boolean {
      const hasPendingComment = this.pendingFeedbackList.some((feedback) =>
        feedback.text?.trim(),
      );
      return hasPendingComment || this.reviewSummary.trim() !== '';
    },
    editorOptions(): EditorOptions {
      return {
        tabSize: 2,
        lineNumbers: true,
        mode: this.mode,
        readOnly: true,
        gutters: ['CodeMirror-linenumbers', 'custom-gutter'],
        viewportMargin: Infinity,
      };
    },
    ensureTenLinesInSolution: {
      get(): string {
        const linesToAdd = 10 - this.value.split('\n').length;
        if (linesToAdd <= 0) {
          return this.value;
        }
        return this.value + '\n'.repeat(linesToAdd);
      },
      set(): void {
        // No-op for v-model binding
      },
    },
  },
  watch: {
    feedbackMap(): void {
      // course.ts has no success callback. It refreshes feedbackMap after
      // setFeedbackList resolves; a failed request leaves this map alone.
      if (!this.reviewAwaitingRefresh) {
        return;
      }
      this.cancelReview();
    },
  },
  mounted() {
    const editor = CodeMirror.fromTextArea(
      this.$refs['cm-editor'] as HTMLTextAreaElement,
      this.editorOptions,
    );

    for (const [feedbackKey, feedback] of this.feedbackMap) {
      const feedbackForm = new FeedbackClass({
        propsData: { feedback },
      });
      feedbackForm.$mount();

      editor.addLineWidget(
        feedback.lineNumber,
        feedbackForm.$el as HTMLElement,
        {
          className: 'px-2',
        },
      );

      const feedbackThreadMap = [...this.feedbackThreadMap]
        .filter(
          ([, feedbackThreadValue]) =>
            feedbackThreadValue.lineNumber == feedbackKey,
        )
        .sort(
          (
            a: [number, ArenaCourseFeedback],
            b: [number, ArenaCourseFeedback],
          ) => a[0] - b[0],
        );
      for (const [, feedbackThread] of feedbackThreadMap) {
        const feedbackThreadForm = new FeedbackThreadClass({
          propsData: {
            feedbackThread,
            saved: true,
          },
        });
        feedbackThreadForm.$mount();
        editor.addLineWidget(
          feedback.lineNumber,
          feedbackThreadForm.$el as HTMLElement,
          {
            className: 'px-2',
          },
        );

        feedbackThreadForm.$on(
          'submit-feedback-thread',
          (feedbackThread: ArenaCourseFeedback) => {
            this.$emit('submit-feedback-thread', {
              ...feedbackThread,
              submissionFeedbackId: feedback.submissionFeedbackId,
            });
          },
        );
      }

      const feedbackThreadNewForm = new FeedbackThreadClass({
        propsData: {
          feedbackThread: {
            lineNumber: feedback.lineNumber,
            text: null,
            status: FeedbackStatus.New,
            author: this.currentUsername,
            authorClassname: this.currentUserClassName,
          },
        },
      });
      feedbackThreadNewForm.$mount();
      editor.addLineWidget(
        feedback.lineNumber,
        feedbackThreadNewForm.$el as HTMLElement,
        {
          className: 'px-2',
        },
      );

      feedbackThreadNewForm.$on(
        'submit-feedback-thread',
        (feedbackThread: ArenaCourseFeedback) => {
          this.$emit('submit-feedback-thread', {
            ...feedbackThread,
            submissionFeedbackId: feedback.submissionFeedbackId,
          });
        },
      );
    }

    if (this.readonly) {
      return;
    }

    editor.on(
      'gutterClick',
      (editor: CodeMirror.Editor, lineNumber: number) => {
        if ((editor.lineInfo(lineNumber).widgets?.length ?? 0) > 0) {
          // There's already a widget in this line, so avoid creating another one.
          return;
        }

        const feedbackForm = new FeedbackClass({
          propsData: {
            feedback: {
              text: null,
              lineNumber,
              status: FeedbackStatus.New,
            },
          },
        });
        feedbackForm.$mount();
        const lineWidget = editor.addLineWidget(
          lineNumber,
          feedbackForm.$el as HTMLElement,
          {
            className: 'px-2',
          },
        );

        feedbackForm.$on('submit', (feedback: ArenaCourseFeedback) => {
          Vue.nextTick(() => {
            // Now that the DOM has changed, we need to tell CodeMirror to
            // recalculate the height of the line widget so that it knows which
            // y coordinate corresponds to which line.
            lineWidget.changed();
          });
          this.setFeedback(feedback);
        });

        feedbackForm.$on('cancel', () => {
          editor.removeLineWidget(lineWidget);
          feedbackForm.$destroy();
        });

        feedbackForm.$on('delete', (feedback: ArenaCourseFeedback) => {
          this.deleteFeedback({ lineNumber: feedback.lineNumber });
          editor.removeLineWidget(lineWidget);
          feedbackForm.$destroy();
        });
      },
    );
  },
  methods: {
    setFeedback({
      lineNumber,
      text = null,
      status,
    }: {
      lineNumber: number;
      text: string | null;
      status: FeedbackStatus;
    }): void {
      this.feedbackMap.set(lineNumber, {
        lineNumber,
        text,
        status,
      });
      this.mapChangeTracker++;
    },
    deleteFeedback({ lineNumber }: { lineNumber: number }): void {
      this.feedbackMap.delete(lineNumber);
      this.mapChangeTracker++;
    },
    cancelReview(): void {
      this.reviewSummary = '';
      this.showReviewPanel = false;
      this.reviewAwaitingRefresh = false;
    },
    saveFeedbackList(): void {
      const generalFeedback = this.reviewSummary.trim();
      this.reviewAwaitingRefresh = true;
      this.$emit('save-feedback-list', {
        feedbackList: this.pendingFeedbackList.flatMap((feedback) => {
          if (!feedback.text?.trim()) {
            return [];
          }
          return [{ lineNumber: feedback.lineNumber, feedback: feedback.text }];
        }),
        generalFeedback: generalFeedback || null,
      });
    },
  },
});
</script>

<style lang="scss">
@import '../../../../sass/main.scss';
@import 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.2.0/css/all.css';

[data-feedback-code-mirror] {
  height: auto;

  .cm-s-default {
    height: 95%;

    .CodeMirror-sizer {
      min-height: 100% !important;
    }

    .CodeMirror-linenumber {
      width: 4em !important;
      cursor: pointer;
    }

    .CodeMirror-linenumber::after {
      font: var(--fa-font-solid);
      width: 1em;
      content: '';
      display: inline-block;
      vertical-align: middle;
      font-weight: 900;
      color: var(--btn-ok-background-color);
      font-size: x-large;
    }

    .CodeMirror-linenumber:hover::after {
      content: '\f0fe';
    }

    .CodeMirror {
      height: auto;

      .CodeMirror-scroll {
        height: auto;
      }
    }
  }
}
</style>
