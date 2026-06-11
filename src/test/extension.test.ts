import * as assert from 'assert';
import * as vscode from 'vscode';

suite('extension', () => {
  test('extension can activate', async () => {
    const extension = vscode.extensions.getExtension('your-publisher-name.explorer-file-colors');

    assert.ok(extension, 'Extension should be registered. Update the publisher in package.json and this test if you rename it.');

    await extension.activate();

    assert.strictEqual(extension.isActive, true);
  });

  test('rules setting can be updated', async () => {
    const config = vscode.workspace.getConfiguration('explorerFileColors');

    await config.update(
      'rules',
      [
        {
          pattern: '\\.md$',
          color: 'explorerFileColors.generated',
          badge: 'MD',
          tooltip: 'Markdown file'
        }
      ],
      vscode.ConfigurationTarget.Global
    );

    const rules = config.get<Array<{ pattern: string; badge: string }>>('rules');

    assert.ok(Array.isArray(rules));
    assert.strictEqual(rules[0].pattern, '\\.md$');
    assert.strictEqual(rules[0].badge, 'MD');
  });
});
