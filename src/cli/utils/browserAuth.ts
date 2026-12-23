import { decodeJwt } from 'jose';
import CliError from '@/cli/errors/CliError.ts';
import { isOrganizationName } from '@/lib/organization/credentials.ts';
import type { Output } from '../output.ts';
import { openUrl } from './open.ts';
import { withSpinner } from './withSpinner.ts';

const CROWDIN_OAUTH_CLIENT_ID = 'wQEqvhU3vLOa2XicmUyT';
const CROWDIN_OAUTH_HOST = 'localhost';
const CROWDIN_OAUTH_PORT = 46221;
const AUTHORIZATION_TIMEOUT_MS = 2 * 60 * 1000;

export interface BrowserAuthorization {
  accessToken: string;
  domain: string | null;
}

// Opens the OAuth page and waits for the callback, reporting progress. Shared by `init` and
// `login`; the caller owns whatever prompt precedes it.
export async function authorizeViaBrowser(output: Output): Promise<BrowserAuthorization> {
  const state = crypto.randomUUID();
  const authorizationUrl = getAuthorizationUrl(state);
  const authorization = startBrowserAuthorization(state);

  if (!openUrl(authorizationUrl)) {
    output.warning(`Error opening a web browser. Please open the following link manually:\n${authorizationUrl}`);
  }

  return await withSpinner(
    output,
    'browserAuth',
    {
      start: 'Waiting for authorization in browser...',
      stop: 'Browser authorization finished successfully',
      fail: 'Browser authorization failed',
    },
    () => authorization,
  );
}

export function getAuthorizationUrl(state: string): string {
  return (
    `https://accounts.crowdin.com/oauth/authorize?` +
    `client_id=${CROWDIN_OAUTH_CLIENT_ID}&` +
    `redirect_uri=http://${CROWDIN_OAUTH_HOST}:${CROWDIN_OAUTH_PORT}/callback&` +
    `response_type=token&` +
    `scope=project&` +
    `state=${encodeURIComponent(state)}`
  );
}

// Spins up a throwaway localhost server and resolves once the browser redirects back to /callback
// with an access token. The caller opens the OAuth page (getAuthorizationUrl) with the same state.
// Stops after one callback.
export function startBrowserAuthorization(
  state: string,
  timeoutMs = AUTHORIZATION_TIMEOUT_MS,
): Promise<BrowserAuthorization> {
  return new Promise<BrowserAuthorization>((resolve, reject) => {
    let server: ReturnType<typeof Bun.serve>;
    let timeout: ReturnType<typeof setTimeout>;

    try {
      server = Bun.serve({
        port: CROWDIN_OAUTH_PORT,
        hostname: CROWDIN_OAUTH_HOST,
        fetch(req) {
          const url = new URL(req.url);

          // Any web page can send a request here. Without this run's state it is answered like an
          // unknown path, so it can neither plant a token nor cancel the real authorization.
          if (url.pathname === '/callback' && url.searchParams.get('state') === state) {
            clearTimeout(timeout);
            server.stop();

            try {
              resolve(parseCallback(url.searchParams));

              // biome-ignore format: one argument per line
              return new Response(
                authenticationPage('You have successfully authenticated.'),
                { headers: { 'Content-Type': 'text/html' } },
              );
            } catch (error) {
              reject(error);

              // biome-ignore format: one argument per line
              return new Response(
                authenticationPage('Something went wrong.'),
                { headers: { 'Content-Type': 'text/html' } }
              );
            }
          }

          return new Response('<h1 style="text-align: center">404 Not Found!</h1>', {
            status: 404,
            headers: { 'Content-Type': 'text/html' },
          });
        },
      });
    } catch {
      reject(
        new CliError(
          `Port ${CROWDIN_OAUTH_PORT} is already in use, so browser authorization can't start. ` +
            'Free the port or re-run with --token to paste an API token instead.',
          1,
          true,
        ),
      );
      return;
    }

    timeout = setTimeout(() => {
      server.stop();
      reject(
        new CliError(
          'Timed out waiting for browser authorization. Re-run with --token to paste an API token instead.',
          1,
          true,
        ),
      );
    }, timeoutMs);
  });
}

// The callback is unauthenticated and the JWT signature is never checked, so the domain is
// untrusted input that ends up as the host of the base URL: anything beyond a bare subdomain
// label (dots, slashes, `#`, an integer IP) could point the CLI at another server.
function parseCallback(params: URLSearchParams): BrowserAuthorization {
  const accessToken = params.get('access_token');

  if (!accessToken) {
    throw new Error(params.get('error') || 'Unknown error');
  }

  const payload = decodeJwt(accessToken);
  const domain = typeof payload.domain === 'string' ? payload.domain : null;

  if (domain && !isOrganizationName(domain)) {
    throw new Error('The access token names an invalid organization domain');
  }

  return { accessToken, domain };
}

function authenticationPage(mainText: string): string {
  return (
    `<link href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600&display=swap" rel="stylesheet"> ` +
    `<style>* { font-family: 'Open Sans', sans-serif; }</style> ` +
    `<title>Crowdin CLI - Authentication</title><br/><br/><br/>` +
    `<div><h1 style='text-align: center;'>${mainText}</h1>` +
    `<p style='text-align: center;'>You may now close this page.</p></div>`
  );
}
