import { projectId } from '@/cli/commands/common/options.ts';
import type { OptionDef } from '@/cli/types.ts';

export const language: OptionDef = {
  name: 'language',
  short: 'l',
  type: 'string',
  variadic: true,
  description: 'Target language identifier. Can be specified multiple times',
};

export const languageAccessPolicy: OptionDef = {
  name: 'public',
  type: 'boolean',
  description: 'Defines whether the project is public. Private by default',
};

export const sourceLanguage: OptionDef = {
  name: 'source-language',
  default: 'en',
  type: 'string',
  description: 'Defines the source language. English by default',
};

export const stringBased: OptionDef = {
  name: 'string-based',
  type: 'boolean',
  description: 'Defines whether the project is string-based',
};

// `project list` and `project add` used to demand a project ID they never needed; accepted and ignored so
// existing scripts keep working. DROP IN THE NEXT MAJOR.
export const ignoredProjectId: OptionDef = { ...projectId, hidden: true };
