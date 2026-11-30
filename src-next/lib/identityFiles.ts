import os from 'node:os';
import path from 'node:path';
import { dump as dumpYaml, load as loadYaml } from 'js-yaml';
import { DEFAULT_BASE_URL } from './organization/credentials.ts';

const ALT_IDENTITY_FILE = '.crowdin.yaml';

// Default identity files in the home directory. Used as the fallback credentials source when
// --identity is not passed, and as the target that `crowdin init` writes the shared API token to.
export const DEFAULT_IDENTITY_FILE = '.crowdin.yml';
export const IDENTITY_FILE_NAMES = [DEFAULT_IDENTITY_FILE, ALT_IDENTITY_FILE];

export function getIdentityFilePath(fileName: string): string {
  return path.join(os.homedir(), fileName);
}

// Merges credentials into the default identity file, keeping whatever else it already holds.
// Used by `init` and `login`. The default base URL is what every command falls back to, so only an
// Enterprise one is stored. The token and base_url are a pair, so any other save drops the stored one:
// the identity file outranks crowdin.yml, and a stale base_url would send the new token elsewhere.
// Returns false when the file can't be written — the caller falls back to the config file.
export async function saveCredentials({ apiToken, baseUrl }: { apiToken: string; baseUrl?: string }): Promise<boolean> {
  const identityFilePath = getIdentityFilePath(DEFAULT_IDENTITY_FILE);

  try {
    let existing: Record<string, unknown> = {};

    if (await Bun.file(identityFilePath).exists()) {
      existing = (loadYaml(await Bun.file(identityFilePath).text()) as Record<string, unknown>) ?? {};
    }

    existing.api_token = apiToken;

    if (baseUrl && baseUrl !== DEFAULT_BASE_URL) {
      existing.base_url = baseUrl;
    } else {
      delete existing.base_url;
    }

    await Bun.write(identityFilePath, dumpYaml(existing));

    return true;
  } catch {
    return false;
  }
}
