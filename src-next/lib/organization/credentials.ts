import type { Credentials } from '@crowdin/crowdin-api-client';

const CROWDIN_API_DOMAIN = 'api.crowdin.com';

export const DEFAULT_BASE_URL = `https://${CROWDIN_API_DOMAIN}`;

/** A bare Enterprise organization name: one hostname label, nothing that could redirect the URL. */
export function isOrganizationName(name: string): boolean {
  return /^[a-z0-9-]+$/i.test(name);
}

/**
 * Extracts the Crowdin Enterprise organization name from a base URL. Returns undefined for the
 * standard crowdin.com host.
 */
export function getOrganization(baseUrl: string): string | undefined {
  const organization = baseUrl
    .replace(/^https?:?\/?\/?/, '')
    .replace(/(\.?[^.]+)?\.?crowdin\.dev(\/api\/v2)?\/?$/, '')
    .replace(/\.?api\./g, '')
    .replace(/\.?crowdin\.com(\/api\/v2)?\/?$/, '')
    .replace(/.+\.test$/, '')
    .replace(/\.e-test$/, '');

  return organization.length === 0 ? undefined : organization;
}

/** Internal Crowdin dev/test hosts. */
export function isUrlForTesting(baseUrl: string): boolean {
  return (
    /^https:\/\/([a-z0-9-]+\.){1,2}crowdin\.dev(\/api\/v2)?$/i.test(baseUrl) ||
    /^https:\/\/([a-z0-9-]+\.)+(e-)?test\.crowdin\.com(\/api\/v2)?$/i.test(baseUrl)
  );
}

/**
 * Builds api-client credentials from a token + config base URL.
 * For testing hosts the raw base URL is passed through (client uses it verbatim, so ensure /api/v2);
 * otherwise only the organization is passed and the client derives the standard URL.
 */
export function buildCredentials(token: string, baseUrl: string): Credentials {
  const organization = getOrganization(baseUrl);
  const apiDomain = getApiDomain(baseUrl, organization);

  return apiDomain ? { token, organization, apiDomain } : { token, organization };
}

/** The API root the client derives from these credentials, for the calls that bypass the client. */
export function buildApiUrl(baseUrl: string): string {
  const organization = getOrganization(baseUrl);
  const apiDomain = getApiDomain(baseUrl, organization) ?? CROWDIN_API_DOMAIN;

  return `https://${organization ? `${organization}.` : ''}${apiDomain}/api/v2`;
}

/** The api domain a testing host carries; undefined elsewhere, where the client's default applies. */
function getApiDomain(baseUrl: string, organization: string | undefined): string | undefined {
  if (!isUrlForTesting(baseUrl)) {
    return undefined;
  }

  const host = baseUrl.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
  const prefix = `${organization}.`;

  return organization && host.toLowerCase().startsWith(prefix.toLowerCase()) ? host.slice(prefix.length) : host;
}

/** The base URL for an Enterprise organization, or the crowdin.com one when there is none. */
export function buildBaseUrl(organization: string | null | undefined): string {
  return organization ? `https://${organization}.${CROWDIN_API_DOMAIN}` : DEFAULT_BASE_URL;
}
