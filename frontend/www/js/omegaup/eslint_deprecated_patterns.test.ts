import path from 'path';
import { ESLint } from 'eslint';

const repoRoot = path.resolve(__dirname, '../../../..');

describe('ESLint deprecated Vue and Bootstrap pattern checks', () => {
  const eslint = new ESLint({
    cwd: repoRoot,
    useEslintrc: true,
  });

  it('rejects vue-property-decorator in a new or migrated component', async () => {
    const code = [
      '<script lang="ts">',
      "import { Vue, Component } from 'vue-property-decorator';",
      '@Component',
      'export default class SampleComponent extends Vue {}',
      '</script>',
    ].join('\n');

    const results = await eslint.lintText(code, {
      filePath: path.join(
        repoRoot,
        'frontend/www/js/omegaup/components/NewMigratedComponent.vue',
      ),
    });

    const restrictedMessages = results[0].messages.filter(
      (msg) => msg.ruleId === 'no-restricted-imports',
    );
    expect(restrictedMessages).toHaveLength(1);
    expect(restrictedMessages[0].message).toContain('defineComponent');
    expect(restrictedMessages[0].message).toContain('#9865');
  });

  it('rejects bootstrap-vue in a new or migrated component', async () => {
    const code = [
      '<script lang="ts">',
      "import { BModal } from 'bootstrap-vue';",
      'export default { components: { BModal } };',
      '</script>',
    ].join('\n');

    const results = await eslint.lintText(code, {
      filePath: path.join(
        repoRoot,
        'frontend/www/js/omegaup/components/NewMigratedComponent.vue',
      ),
    });

    const restrictedMessages = results[0].messages.filter(
      (msg) => msg.ruleId === 'no-restricted-imports',
    );
    expect(restrictedMessages).toHaveLength(1);
    expect(restrictedMessages[0].message).toContain('Bootstrap 5');
    expect(restrictedMessages[0].message).toContain('#9835');
  });

  it('allows defineComponent in a migrated component', async () => {
    const code = [
      '<script lang="ts">',
      "import { defineComponent } from 'vue';",
      'export default defineComponent({',
      "  name: 'MigratedComponent',",
      '});',
      '</script>',
    ].join('\n');

    const results = await eslint.lintText(code, {
      filePath: path.join(
        repoRoot,
        'frontend/www/js/omegaup/components/NewMigratedComponent.vue',
      ),
    });

    const restrictedMessages = results[0].messages.filter(
      (msg) => msg.ruleId === 'no-restricted-imports',
    );
    expect(restrictedMessages).toHaveLength(0);
  });

  it('does not break existing legacy components in the allowlist', async () => {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const allowlist = require('../../../../.eslint-legacy-allowlist.json');
    const sampleLegacyFile = allowlist.vueDecorators[0];
    expect(sampleLegacyFile).toBeDefined();

    const code = [
      '<script lang="ts">',
      "import { Vue, Component } from 'vue-property-decorator';",
      '@Component',
      'export default class LegacyComponent extends Vue {}',
      '</script>',
    ].join('\n');

    const results = await eslint.lintText(code, {
      filePath: path.join(repoRoot, sampleLegacyFile),
    });

    const restrictedMessages = results[0].messages.filter(
      (msg) => msg.ruleId === 'no-restricted-imports',
    );
    expect(restrictedMessages).toHaveLength(0);
  });
});
