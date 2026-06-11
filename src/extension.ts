import * as vscode from 'vscode';
import { compileRules, CompiledRule, findMatchingRule, Rule, trimBadge } from './rules';

class RegexFileDecorationProvider implements vscode.FileDecorationProvider {
  private readonly emitter = new vscode.EventEmitter<vscode.Uri | vscode.Uri[] | undefined>();
  private readonly disposables: vscode.Disposable[] = [];
  private rules: CompiledRule[] = [];

  readonly onDidChangeFileDecorations = this.emitter.event;

  constructor() {
    this.reloadRules();

    this.disposables.push(
      vscode.workspace.onDidChangeConfiguration(event => {
        if (event.affectsConfiguration('explorerFileColors.rules')) {
          this.reloadRules();
          this.emitter.fire(undefined);
        }
      })
    );
  }

  provideFileDecoration(
    uri: vscode.Uri,
    token: vscode.CancellationToken
  ): vscode.ProviderResult<vscode.FileDecoration> {
    if (token.isCancellationRequested || uri.scheme !== 'file') {
      return undefined;
    }

    const match = findMatchingRule(uri.fsPath, this.rules);

    if (!match) {
      return undefined;
    }

    const decoration = new vscode.FileDecoration(
      trimBadge(match.badge),
      match.tooltip ?? `Matched ${match.pattern}`,
      new vscode.ThemeColor(match.color)
    );

    decoration.propagate = match.propagate ?? false;

    return decoration;
  }

  dispose(): void {
    this.emitter.dispose();

    for (const disposable of this.disposables) {
      disposable.dispose();
    }
  }

  private reloadRules(): void {
    const config = vscode.workspace.getConfiguration('explorerFileColors');
    const rawRules = config.get<Rule[]>('rules', []);
    const nextRules: CompiledRule[] = [];

    for (const rule of rawRules) {
      try {
        const compiled = compileRules([rule]);
        nextRules.push(...compiled);

        if (compiled.length === 0 && rule.pattern) {
          console.warn(`Explorer File Colors skipped invalid rule: ${rule.pattern}`);
        }
      } catch (error) {
        console.warn(`Explorer File Colors failed to compile rule: ${rule.pattern}`, error);
      }
    }

    this.rules = nextRules;
  }
}

export function activate(context: vscode.ExtensionContext): void {
  const provider = new RegexFileDecorationProvider();

  context.subscriptions.push(
    provider,
    vscode.window.registerFileDecorationProvider(provider)
  );
}

export function deactivate(): void {
  // Disposables registered in activate are cleaned up by VS Code.
}
