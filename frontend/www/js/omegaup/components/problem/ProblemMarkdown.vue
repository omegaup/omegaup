<template>
  <div
    ref="root"
    data-markdown-statement
    :class="{ 'full-width': fullWidth }"
  ></div>
</template>

<script lang="ts">
import { Vue, Component, Emit, Prop, Ref, Watch } from 'vue-property-decorator';
import { icon } from '@fortawesome/fontawesome-svg-core';
import { faCheck, faCopy } from '@fortawesome/free-solid-svg-icons';
import * as markdown from '../../markdown';
import * as ui from '../../ui';
import { types } from '../../api_types';
import LibinteractiveDownload from './templates/LibinteractiveDownload.vue';
import OutputOnlyDownload from './templates/OutputOnlyDownload.vue';

import T from '../../lang';

declare global {
  interface Window {
    MathJax?: {
      tex: any;
      startup: {
        typeset: boolean;
        elements?: HTMLElement[];
        ready: () => void;
        defaultReady?: () => void;
      };
      typeset?: (elements?: HTMLElement[]) => void;
      options: any;
      loader: any;
    };
  }
}

@Component
export default class ProblemMarkdown extends Vue {
  @Prop() markdown!: string;
  @Ref() root!: HTMLElement;
  @Prop({ default: null }) imageMapping!: markdown.ImageMapping | null;
  @Prop({ default: null }) sourceMapping!: markdown.SourceMapping | null;
  @Prop({ default: null })
  problemSettings!: types.ProblemSettingsDistrib | null;
  @Prop({ default: false }) preview!: boolean;
  @Prop({ default: false }) fullWidth!: boolean;

  private vueInstances: Vue[] = [];

  markdownConverter = new markdown.Converter({ preview: this.preview });

  get html(): string {
    if (this.problemSettings || this.imageMapping) {
      return this.markdownConverter.makeHtmlWithImages(
        this.markdown,
        this.imageMapping || {},
        this.sourceMapping || {},
        this.problemSettings || undefined,
      );
    }
    return this.markdownConverter.makeHtml(this.markdown);
  }

  mounted(): void {
    this.renderMathJax();
    this.injectTemplates();
    this.renderMermaid();
  }

  @Watch('markdown')
  onMarkdownChanged() {
    this.renderMathJax();
    this.renderMermaid();
  }

  @Emit('rendered')
  private renderMathJax(): void {
    this.root.innerHTML = this.html;
    this.root
      .querySelectorAll(
        ':scope > pre, .sample_io > tbody > tr > td:nth-child(-n + 2) > pre',
      )
      .forEach((pre) => {
        const value = pre.textContent;
        if (!value) return;

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'clipboard btn btn-sm';
        button.title = T.wordsCopyToClipboard;
        button.setAttribute('aria-label', T.wordsCopyToClipboard);
        const copyIcon = icon(faCopy).node[0];
        button.appendChild(copyIcon);

        const status = document.createElement('span');
        status.className = 'sr-only';
        status.setAttribute('role', 'status');
        let resetFeedback: number;
        let copying = false;
        button.addEventListener('click', async (event) => {
          event.stopPropagation();
          if (copying) return;
          copying = true;
          window.clearTimeout(resetFeedback);
          button.replaceChildren(copyIcon);
          status.textContent = '';
          const copied = await ui.copyToClipboard(value);
          copying = false;
          if (!copied) return;
          button.replaceChildren(icon(faCheck).node[0]);
          status.textContent = T.wordsCopiedToClipboard;
          resetFeedback = window.setTimeout(() => {
            button.replaceChildren(copyIcon);
            status.textContent = '';
          }, 1500);
        });
        pre.before(button, status);
      });
    if (!window.MathJax?.startup) {
      window.MathJax = {
        tex: {
          inlineMath: [
            ['$', '$'],
            ['\\(', '\\)'],
          ],
          processEscapes: true,
          autoload: { color: [], colorV2: ['color'] },
          packages: { '[+]': ['noerrors'] },
        },
        startup: {
          typeset: true,
          elements: [],
          ready: () => {
            if (!window.MathJax?.startup) {
              return;
            }
            if (window.MathJax.startup.defaultReady) {
              window.MathJax.startup.defaultReady();
            }
            if (
              window.MathJax.startup.elements &&
              window.MathJax.startup.elements.length > 0 &&
              window.MathJax.typeset
            ) {
              window.MathJax.typeset(window.MathJax.startup.elements.splice(0));
            }
          },
        },
        options: {
          ignoreHtmlClass: 'tex2jax_ignore',
          processHtmlClass: 'tex2jax_process',
        },
        loader: { load: ['[tex]/noerrors'] },
      };
      // Now that the global MathJax config is set, we can lazily load the
      // library. The element to be rendered will be queued up in
      // MathJax.startup.elements.
      let scriptElement = document.getElementById(
        'MathJax-script',
      ) as HTMLScriptElement | null;
      if (!scriptElement) {
        scriptElement = document.createElement('script');
        scriptElement.src = '/third_party/js/mathjax/es5/tex-svg.js';
        scriptElement.id = 'MathJax-script';
        document.head.appendChild(scriptElement);
      }
    }

    if (!window.MathJax.typeset) {
      // In case the library hasn't quite finished loading completely, add the
      // current element to the queue of elements that need to be rendered.
      if (!window.MathJax.startup.elements) {
        window.MathJax.startup.elements = [];
      }
      if (window.MathJax.startup.elements.indexOf(this.root) === -1) {
        window.MathJax.startup.elements.push(this.root);
      }
      return;
    }

    window.MathJax.typeset([this.root]);
  }

  private async renderMermaid(): Promise<void> {
    try {
      await this.markdownConverter.renderMermaidDiagrams(this.root);
    } catch (error) {
      console.error('Error rendering Mermaid diagrams:', error);
    }
  }

  private injectTemplates(): void {
    const templateComponents: Record<string, any> = {
      'libinteractive:download': LibinteractiveDownload,
      'output-only:download': OutputOnlyDownload,
    };

    const templates = this.root.querySelectorAll(
      'template[data-template-name]',
    );
    for (const template of templates) {
      const name = template.getAttribute('data-template-name');
      if (!name || !templateComponents[name]) continue;

      const mountPoint = document.createElement('div');
      template.replaceWith(mountPoint);

      const app = new Vue({
        render: (h) => h(templateComponents[name]),
      });
      app.$mount(mountPoint);

      this.vueInstances.push(app);
    }
  }

  beforeDestroy() {
    for (const app of this.vueInstances) {
      app.$destroy();
      if (app.$el && app.$el.parentNode) {
        app.$el.parentNode.removeChild(app.$el);
      }
    }
    this.vueInstances = [];
  }
}
</script>

<style lang="scss">
// This file cannot use `scoped` because it injects elements into the DOM at
// runtime, and is incompatible with how webpacked Vue creates scoped rules: by
// adding a compile-time random prefix to all classes.
//
// Instead, all the rules in this file are added as children of the root
// element, which has the `data-markdown-statement` data attribute.
@import '../../../../../../node_modules/prismjs/themes/prism.css';
@import '../../../../sass/main.scss';

[data-markdown-statement] {
  display: block;
  max-width: 50em;
  margin: 0 auto;

  &.full-width {
    max-width: 100%;
  }

  h1 {
    font-size: 1.3em;
    margin: 1em 0 0.5em 0;
    font-weight: bold;
  }

  h2 {
    font-size: 1.1em;
    margin: 1em 0 0.5em 0;
    font-weight: bold;
  }

  h3 {
    font-size: 1em;
    margin: 1em 0 0.5em 0;
    font-weight: bold;
  }

  p,
  li {
    hyphens: auto;
    line-height: 150%;
    text-align: justify;
    orphans: 2;
    widows: 2;
    page-break-inside: avoid;
  }

  p {
    margin-bottom: 1em;
  }

  ul {
    list-style: disc;
  }

  ol {
    list-style: decimal;
  }

  ul li,
  ol li {
    margin-left: 0.25em;
  }

  pre {
    padding: 16px;
    background: var(--markdown-pre-background-color);
    margin: 1em 0;
    border-radius: 6px;
    display: block;
    line-height: 125%;
  }

  & > pre > button {
    margin-right: -16px;
    margin-top: -16px;
    padding: 6px;
    font-size: 90%;
  }

  button.clipboard {
    color: inherit;
    border-color: var(--markdown-button-clipboard-border-color);
    line-height: 1;

    svg {
      width: 1em;
    }

    &:focus-visible {
      outline: 2px solid currentColor;
      outline-offset: 2px;
    }
  }

  td > button.clipboard {
    float: right;
    margin-left: 0.5em;
  }

  figure {
    text-align: center;
    page-break-inside: avoid;
  }

  details {
    padding: 16px;
    border: 1px solid var(--markdown-details-border-color);

    summary {
      color: var(--markdown-details-summary-font-color);
    }

    &[open] > summary {
      margin-bottom: 24px;
    }
  }

  table td {
    border: 1px solid var(--markdown-td-border-color);
    padding: 10px;
  }

  table th {
    text-align: center;
  }

  table.sample_io {
    margin: 5px;
    padding: 5px;

    tbody {
      background: var(--markdown-sample-io-tbody-background-color);
      border: 1px solid var(--markdown-sample-io-tbody-border-color);

      tr:nth-child(even) {
        background: var(--markdown-sample-io-tr-even-element-background-color);
      }
    }

    th {
      padding: 10px;
      border-top: 0;
    }

    td {
      vertical-align: top;
      padding: 10px;
      border: 1px solid var(--markdown-sample-io-td-border-color);
    }

    pre {
      white-space: pre;
      word-break: keep-all;
      word-wrap: normal;
      background: transparent;
      border: 0;
      padding: 0;
      margin: inherit;
      max-width: 800px;
      overflow-x: auto;

      & > button {
        margin-left: 2em;
        padding: 3px;
        font-size: 80%;
      }
    }
  }

  iframe {
    width: 100%;
    height: 400px;
  }

  a.libinteractive-help {
    display: inline-block;
    float: right;
  }

  code.libinteractive-download,
  code.output-only-download {
    background: var(--markdown-libinteractive-download-background-color);
    color: var(--markdown-libinteractive-download-font-color);
    margin: 1em 0;
    border: 1px dotted var(--markdown-libinteractive-download-border-color);
    display: block;
    text-align: center;
    font-size: 2em;
    line-height: 3em;
    min-height: 3em;
  }

  img {
    max-width: 100%;
    page-break-inside: avoid;
  }

  // Styles for Mermaid diagrams
  .mermaid-diagram {
    text-align: center;
    margin: 1.5rem 0;
    padding: 1rem;
    background-color: var(--markdown-mermaid-background-color);
    border: 1px solid var(--markdown-mermaid-border-color);
    border-radius: 4px;

    svg {
      max-width: 100%;
      height: auto;
      display: inline-block;
      font-family: 'trebuchet ms', verdana, arial, sans-serif;
      font-size: inherit;
    }

    // Ensure text elements are visible
    text {
      fill: currentColor;
      font-family: 'trebuchet ms', verdana, arial, sans-serif;
    }

    .nodeLabel,
    .edgeLabel {
      color: var(--markdown-mermaid-text-color);
      fill: var(--markdown-mermaid-text-color);
    }

    // Label backgrounds
    .label {
      color: var(--markdown-mermaid-text-color);
      fill: var(--markdown-mermaid-text-color);
    }

    .labelText {
      fill: var(--markdown-mermaid-text-color);
    }
  }

  .mermaid-error {
    border: 2px solid var(--markdown-mermaid-error-border-color);
    background-color: var(--markdown-mermaid-error-background-color);
  }

  .mermaid-error-message {
    color: var(--markdown-mermaid-error-text-color);
    background-color: var(--markdown-mermaid-error-background-color);
    border: 1px solid var(--markdown-mermaid-error-message-border-color);
    padding: 0.75rem 1.25rem;
    margin-bottom: 1rem;
    border-radius: 0.25rem;
    font-family: monospace;
    font-size: 0.9rem;
  }
}
</style>
