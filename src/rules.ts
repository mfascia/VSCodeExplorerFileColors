import * as path from 'path';

export type Rule = {
  pattern: string;
  color: string;
  badge?: string;
  tooltip?: string;
  flags?: string;
  propagate?: boolean;
};

export type CompiledRule = Rule & {
  regex: RegExp;
};

export function compileRules(rules: Rule[]): CompiledRule[] {
  const compiled: CompiledRule[] = [];

  for (const rule of rules) {
    if (!rule.pattern || !rule.color) {
      continue;
    }

    try {
      compiled.push({
        ...rule,
        regex: new RegExp(rule.pattern, sanitizeFlags(rule.flags))
      });
    } catch (error) {
      // Keep this helper environment-agnostic. The extension logs invalid rules.
      continue;
    }
  }

  return compiled;
}

export function findMatchingRule(filePath: string, rules: CompiledRule[]): CompiledRule | undefined {
  const fileName = path.basename(filePath);

  for (const rule of rules) {
    resetLastIndex(rule.regex);

    if (rule.regex.test(fileName)) {
      return rule;
    }

    resetLastIndex(rule.regex);

    if (rule.regex.test(filePath)) {
      return rule;
    }
  }

  return undefined;
}

export function trimBadge(badge: string | undefined): string | undefined {
  if (!badge) {
    return undefined;
  }

  const trimmed = badge.trim();
  return trimmed.length === 0 ? undefined : trimmed.slice(0, 2);
}

function sanitizeFlags(flags: string | undefined): string | undefined {
  if (!flags) {
    return undefined;
  }

  // Global/sticky regexes are stateful when reused. Remove them so repeated
  // decoration checks are deterministic.
  return flags.replace(/[gy]/g, '');
}

function resetLastIndex(regex: RegExp): void {
  regex.lastIndex = 0;
}
