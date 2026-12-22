import { afterEach, beforeEach, describe, expect, spyOn, test } from 'bun:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { CrowdinError } from '@crowdin/crowdin-api-client';
import type { Command } from 'commander';
import InitCommand from '@/cli/commands/init/InitCommand.ts';
import AuthorizationError from '@/cli/errors/AuthorizationError.ts';
import CliError from '@/cli/errors/CliError.ts';
import { createOutput } from '@/cli/output.ts';

describe('InitCommand', () => {
  let previousCwd: string;
  let tempDir: string;
  const globalOptions = {
    verbose: false,
    config: '',
    colors: false,
    progress: false,
    output: 'json',
    destination: 'crowdin.yml',
  };

  beforeEach(async () => {
    previousCwd = process.cwd();
    tempDir = await mkdtemp(join(tmpdir(), 'crowdin-init-command-'));
    process.chdir(tempDir);
  });

  afterEach(async () => {
    process.chdir(previousCwd);
    await rm(tempDir, { recursive: true, force: true });
  });

  test('writes config skeleton from provided options', async () => {
    const command = new InitCommand(() => createOutput(globalOptions)) as InitCommand & Record<string, unknown>;
    const apiToken = 'a'.repeat(80);
    const destination = 'crowdin.test.yml';

    // @ts-expect-error
    command.authorizeViaBrowser = async () => {
      throw new Error('authorizeViaBrowser should not be called when token option is provided');
    };
    // @ts-expect-error
    command.isEnterprise = async () => false;
    // @ts-expect-error
    command.getAuthorizedUser = async () => ({ data: { id: 1 } });
    // @ts-expect-error
    command.selectProject = async () => ({ data: { id: 321 } });
    // @ts-expect-error
    command.writeCredentials = async () => true;

    const commandContext = {
      optsWithGlobals: () => ({
        ...globalOptions,
        destination,
        token: apiToken,
        projectId: 321,
        basePath: '/workspace/app',
        baseUrl: 'https://api.crowdin.com',
        source: '/src-next/**/*.json',
        translation: '/locale/%locale%/%original_file_name%',
        preserveHierarchy: false,
      }),
    } as Command;

    await command.defaultAction(commandContext);

    const config = await Bun.file(join(tempDir, destination)).text();

    expect(config).toContain('"project_id": "321"');
    expect(config).not.toContain('"api_token"');
    expect(config).toContain('"base_path": "/workspace/app"');
    expect(config).toContain('"base_url": "https://api.crowdin.com"');
    expect(config).toContain('"preserve_hierarchy": false');
    expect(config).toContain('"source": "/src-next/**/*.json"');
    expect(config).toContain('"translation": "/locale/%locale%/%original_file_name%"');
  });

  test('writes config to an absolute destination as given', async () => {
    const command = new InitCommand(() => createOutput(globalOptions));
    const destination = join(tempDir, 'absolute.yml');
    const commandContext = {
      optsWithGlobals: () => ({ ...globalOptions, destination, quiet: true, preserveHierarchy: true }),
    } as Command;

    await command.defaultAction(commandContext);

    expect(await Bun.file(destination).exists()).toBe(true);
  });

  test('writes enterprise base url from provided organization url', async () => {
    const command = new InitCommand(() => createOutput(globalOptions)) as InitCommand & Record<string, unknown>;
    const apiToken = 'a'.repeat(80);
    const destination = 'crowdin.enterprise.yml';

    // @ts-expect-error
    command.authorizeViaBrowser = async () => {
      throw new Error('authorizeViaBrowser should not be called when token option is provided');
    };
    // @ts-expect-error
    command.isEnterprise = async () => {
      throw new Error('isEnterprise should not be called when baseUrl contains organization');
    };
    // @ts-expect-error
    command.getAuthorizedUser = async () => ({ data: { id: 1 } });
    // @ts-expect-error
    command.selectProject = async () => ({ data: { id: 987 } });
    const savedCredentials: unknown[][] = [];
    // @ts-expect-error
    command.writeCredentials = async (...args: unknown[]) => savedCredentials.push(args) > 0;

    const commandContext = {
      optsWithGlobals: () => ({
        ...globalOptions,
        destination,
        token: apiToken,
        projectId: 987,
        basePath: '.',
        baseUrl: 'https://enterprise.crowdin.com',
        source: '/src-next/**/*.json',
        translation: '/locale/%locale%/%original_file_name%',
        preserveHierarchy: true,
      }),
    } as Command;

    await command.defaultAction(commandContext);

    const config = await Bun.file(join(tempDir, destination)).text();

    expect(config).toContain('"project_id": "987"');
    expect(config).toContain('"base_url": "https://enterprise.api.crowdin.com"');
    // The identity file gets the base url too, or commands outside the project would use crowdin.com.
    expect(savedCredentials).toEqual([[apiToken, 'https://enterprise.api.crowdin.com']]);
  });

  test.each([
    ['https://acme.env.crowdin.dev', 'https://acme.env.crowdin.dev', 'https://acme.env.crowdin.dev/api/v2'],
    ['https://crowdin.com/api/', 'https://api.crowdin.com', 'https://api.crowdin.com/api/v2'],
    ['https://acme.crowdin.com/api/v2', 'https://acme.api.crowdin.com', 'https://acme.api.crowdin.com/api/v2'],
  ])('verifies and saves --base-url %s as %s', async (flag, savedUrl, apiUrl) => {
    const command = new InitCommand(() => createOutput(globalOptions)) as InitCommand & Record<string, unknown>;
    const verifiedAt: string[] = [];
    const savedCredentials: unknown[][] = [];

    // @ts-expect-error
    command.getAuthorizedUser = async (client: { usersApi: { url: string } }) => {
      verifiedAt.push(client.usersApi.url);
      return { data: { id: 1 } };
    };
    // @ts-expect-error
    command.selectProject = async () => ({ data: { id: 1 } });
    // @ts-expect-error
    command.writeCredentials = async (...args: unknown[]) => savedCredentials.push(args) > 0;

    const commandContext = {
      optsWithGlobals: () => ({
        ...globalOptions,
        token: 'a'.repeat(80),
        baseUrl: flag,
        basePath: '.',
        source: '/src/**/*.json',
        translation: '/locale/%locale%/%original_file_name%',
        preserveHierarchy: true,
      }),
    } as Command;

    await command.defaultAction(commandContext);

    expect(verifiedAt).toEqual([apiUrl]);
    expect(savedCredentials).toEqual([['a'.repeat(80), savedUrl]]);
    expect(await Bun.file(join(tempDir, 'crowdin.yml')).text()).toContain(`"base_url": "${savedUrl}"`);
  });

  test('browser login organization wins over --base-url', async () => {
    const command = new InitCommand(() => createOutput(globalOptions)) as InitCommand & Record<string, unknown>;
    const savedCredentials: unknown[][] = [];

    // @ts-expect-error
    command.readSavedToken = async () => undefined;
    // @ts-expect-error
    command.authorizeViaBrowser = async () => ({ accessToken: 'b'.repeat(80), domain: 'other' });
    // @ts-expect-error
    command.getAuthorizedUser = async () => ({ data: { id: 1 } });
    // @ts-expect-error
    command.selectProject = async () => ({ data: { id: 1 } });
    // @ts-expect-error
    command.writeCredentials = async (...args: unknown[]) => savedCredentials.push(args) > 0;

    const commandContext = {
      optsWithGlobals: () => ({
        ...globalOptions,
        baseUrl: 'https://acme.crowdin.com',
        basePath: '.',
        source: '/src/**/*.json',
        translation: '/locale/%locale%/%original_file_name%',
        preserveHierarchy: true,
      }),
    } as Command;

    await command.defaultAction(commandContext);

    expect(savedCredentials).toEqual([['b'.repeat(80), 'https://other.api.crowdin.com']]);
  });

  test('verifies and saves the organization typed at the Enterprise prompt', async () => {
    const command = new InitCommand(() => createOutput(globalOptions)) as InitCommand & Record<string, unknown>;
    const verifiedAt: string[] = [];
    const savedCredentials: unknown[][] = [];

    // @ts-expect-error
    command.isEnterprise = async () => true;
    // @ts-expect-error
    command.getEnterpriseDomain = async () => 'acme';
    // @ts-expect-error
    command.getAuthorizedUser = async (client: { usersApi: { url: string } }) => {
      verifiedAt.push(client.usersApi.url);
      return { data: { id: 1 } };
    };
    // @ts-expect-error
    command.selectProject = async () => ({ data: { id: 1 } });
    // @ts-expect-error
    command.writeCredentials = async (...args: unknown[]) => savedCredentials.push(args) > 0;

    const commandContext = {
      optsWithGlobals: () => ({
        ...globalOptions,
        token: 'a'.repeat(80),
        basePath: '.',
        source: '/src/**/*.json',
        translation: '/locale/%locale%/%original_file_name%',
        preserveHierarchy: true,
      }),
    } as Command;

    await command.defaultAction(commandContext);

    expect(verifiedAt).toEqual(['https://acme.api.crowdin.com/api/v2']);
    expect(savedCredentials).toEqual([['a'.repeat(80), 'https://acme.api.crowdin.com']]);
  });

  test('verifies a typed token against the --base-url host', async () => {
    const command = new InitCommand(() => createOutput(globalOptions)) as InitCommand & Record<string, unknown>;
    const verifiedAt: string[] = [];
    const savedCredentials: unknown[][] = [];

    // @ts-expect-error
    command.readSavedToken = async () => undefined;
    // @ts-expect-error
    command.authorizeViaBrowser = async () => null;
    // @ts-expect-error
    command.getToken = async () => 'c'.repeat(80);
    // @ts-expect-error
    command.getAuthorizedUser = async (client: { usersApi: { url: string } }) => {
      verifiedAt.push(client.usersApi.url);
      return { data: { id: 1 } };
    };
    // @ts-expect-error
    command.selectProject = async () => ({ data: { id: 1 } });
    // @ts-expect-error
    command.writeCredentials = async (...args: unknown[]) => savedCredentials.push(args) > 0;

    const commandContext = {
      optsWithGlobals: () => ({
        ...globalOptions,
        baseUrl: 'https://acme.env.crowdin.dev',
        basePath: '.',
        source: '/src/**/*.json',
        translation: '/locale/%locale%/%original_file_name%',
        preserveHierarchy: true,
      }),
    } as Command;

    await command.defaultAction(commandContext);

    expect(verifiedAt).toEqual(['https://acme.env.crowdin.dev/api/v2']);
    expect(savedCredentials).toEqual([['c'.repeat(80), 'https://acme.env.crowdin.dev']]);
  });

  test('does not overwrite existing config file', async () => {
    const globalOptions = {
      verbose: false,
      config: '',
      colors: false,
      progress: false,
      output: 'json',
      destination: 'crowdin.yml',
    };

    const command = new InitCommand(() => createOutput(globalOptions)) as InitCommand & Record<string, unknown>;
    const configPath = join(tempDir, 'crowdin.yml');

    await Bun.write(configPath, 'existing config');

    // @ts-expect-error
    command.confirmOverwrite = async () => false;
    // @ts-expect-error
    command.authorizeViaBrowser = async () => {
      throw new Error('authorizeViaBrowser should not be called when config file already exists');
    };
    // @ts-expect-error
    command.getAuthorizedUser = async () => {
      throw new Error('getAuthorizedUser should not be called when config file already exists');
    };
    // @ts-expect-error
    command.selectProject = async () => {
      throw new Error('selectProject should not be called when config file already exists');
    };

    const commandContext = {
      optsWithGlobals: () => globalOptions,
    } as Command;

    await command.defaultAction(commandContext);

    expect(await Bun.file(configPath).text()).toBe('existing config');
  });

  test('overwrites existing config file when confirmed', async () => {
    const command = new InitCommand(() => createOutput(globalOptions)) as InitCommand & Record<string, unknown>;
    const apiToken = 'a'.repeat(80);
    const configPath = join(tempDir, 'crowdin.yml');

    await Bun.write(configPath, 'existing config');

    // @ts-expect-error
    command.confirmOverwrite = async () => true;
    // @ts-expect-error
    command.isEnterprise = async () => false;
    // @ts-expect-error
    command.getAuthorizedUser = async () => ({ data: { id: 1 } });
    // @ts-expect-error
    command.selectProject = async () => ({ data: { id: 321 } });
    // @ts-expect-error
    command.writeCredentials = async () => true;

    const commandContext = {
      optsWithGlobals: () => ({
        ...globalOptions,
        token: apiToken,
        projectId: 321,
        basePath: '.',
        baseUrl: 'https://api.crowdin.com',
        source: '/src-next/**/*.json',
        translation: '/locale/%locale%/%original_file_name%',
        preserveHierarchy: false,
      }),
    } as Command;

    await command.defaultAction(commandContext);

    const config = await Bun.file(configPath).text();

    expect(config).not.toBe('existing config');
    expect(config).toContain('"project_id": "321"');
  });

  test('reuses saved token when confirmed', async () => {
    const command = new InitCommand(() => createOutput(globalOptions)) as InitCommand & Record<string, unknown>;
    const destination = 'crowdin.saved.yml';

    // @ts-expect-error
    command.readSavedToken = async () => 's'.repeat(80);
    // @ts-expect-error
    command.confirmUseSavedToken = async () => true;
    // @ts-expect-error
    command.authorizeViaBrowser = async () => {
      throw new Error('authorizeViaBrowser should not be called when a saved token is reused');
    };
    // @ts-expect-error
    command.getToken = async () => {
      throw new Error('getToken should not be called when a saved token is reused');
    };
    // @ts-expect-error
    command.isEnterprise = async () => false;
    // @ts-expect-error
    command.getAuthorizedUser = async () => ({ data: { id: 1 } });
    // @ts-expect-error
    command.selectProject = async () => ({ data: { id: 555 } });
    // @ts-expect-error
    command.writeCredentials = async () => true;

    const commandContext = {
      optsWithGlobals: () => ({
        ...globalOptions,
        destination,
        projectId: 555,
        basePath: '.',
        baseUrl: 'https://api.crowdin.com',
        source: '/src-next/**/*.json',
        translation: '/locale/%locale%/%original_file_name%',
        preserveHierarchy: false,
      }),
    } as Command;

    await command.defaultAction(commandContext);

    const config = await Bun.file(join(tempDir, destination)).text();

    expect(config).toContain('"project_id": "555"');
  });

  test('skips the enterprise prompt after browser authorization', async () => {
    const command = new InitCommand(() => createOutput(globalOptions)) as InitCommand & Record<string, unknown>;
    const destination = 'crowdin.browser.yml';

    // @ts-expect-error
    command.readSavedToken = async () => undefined;
    // crowdin.com token: JWT carries no domain, so the org is known to be non-enterprise.
    // @ts-expect-error
    command.authorizeViaBrowser = async () => ({ accessToken: 'b'.repeat(80), domain: null });
    // @ts-expect-error
    command.isEnterprise = async () => {
      throw new Error('isEnterprise should not be called after browser authorization');
    };
    // @ts-expect-error
    command.getToken = async () => {
      throw new Error('getToken should not be called after browser authorization');
    };
    // @ts-expect-error
    command.getAuthorizedUser = async () => ({ data: { id: 1 } });
    // @ts-expect-error
    command.selectProject = async () => ({ data: { id: 777 } });
    // @ts-expect-error
    command.writeCredentials = async () => true;

    const commandContext = {
      optsWithGlobals: () => ({
        ...globalOptions,
        destination,
        projectId: 777,
        basePath: '.',
        baseUrl: 'https://api.crowdin.com',
        source: '/src-next/**/*.json',
        translation: '/locale/%locale%/%original_file_name%',
        preserveHierarchy: false,
      }),
    } as Command;

    await command.defaultAction(commandContext);

    const config = await Bun.file(join(tempDir, destination)).text();

    expect(config).toContain('"project_id": "777"');
    expect(config).toContain('"base_url": "https://api.crowdin.com"');
  });

  test('rejects a --base-url that is not a Crowdin URL before sending the token anywhere', async () => {
    const command = new InitCommand(() => createOutput(globalOptions)) as InitCommand & Record<string, unknown>;
    const destination = 'crowdin.evil.yml';

    // Any step past validation fails fast instead of waiting on a prompt.
    for (const step of ['isEnterprise', 'getEnterpriseDomain', 'getAuthorizedUser']) {
      command[step] = async () => {
        throw new Error(`${step} should not be reached with an untrusted base url`);
      };
    }

    const commandContext = {
      optsWithGlobals: () => ({
        ...globalOptions,
        destination,
        token: 'a'.repeat(80),
        baseUrl: 'https://evil.com/x.test.crowdin.com',
      }),
    } as Command;

    await expect(command.defaultAction(commandContext)).rejects.toThrow('base_url must be a Crowdin URL');
    expect(await Bun.file(join(tempDir, destination)).exists()).toBe(false);
  });

  test('validateOrganizationName accepts a name or its URL and rejects anything that redirects the host', () => {
    const command = new InitCommand(() => createOutput(globalOptions)) as InitCommand & Record<string, unknown>;

    // @ts-expect-error - exercising the private validateOrganizationName (the prompt's validate fn)
    expect(command.validateOrganizationName('acme')).toBeUndefined();
    // @ts-expect-error
    expect(command.validateOrganizationName('https://acme.crowdin.com')).toBeUndefined();
    // @ts-expect-error
    expect(command.validateOrganizationName('')).toBe('Organization name is required');
    // @ts-expect-error
    expect(command.validateOrganizationName('16909060/x')).toBe(
      "'16909060/x' is not a Crowdin organization name or URL",
    );
    // @ts-expect-error
    expect(command.validateOrganizationName('evil.com#')).toBe("'evil.com#' is not a Crowdin organization name or URL");
  });

  test('validateProjectDirectory rejects a missing path and accepts an existing one', () => {
    const command = new InitCommand(() => createOutput(globalOptions)) as InitCommand & Record<string, unknown>;
    const missingPath = join(tempDir, 'does-not-exist');

    // @ts-expect-error - exercising the private validateProjectDirectory (the prompt's validate fn)
    expect(command.validateProjectDirectory(missingPath)).toBe(`Path '${missingPath}' doesn't exist`);
    // @ts-expect-error
    expect(command.validateProjectDirectory(tempDir)).toBeUndefined();
  });

  test('validateTranslationPattern rejects unknown placeholders and accepts valid/empty input', () => {
    const command = new InitCommand(() => createOutput(globalOptions)) as InitCommand & Record<string, unknown>;

    // @ts-expect-error - exercising the private validateTranslationPattern (the prompt's validate fn)
    expect(command.validateTranslationPattern('/resources/%bogus%/%original_file_name%')).toBe(
      "Translation pattern '/resources/%bogus%/%original_file_name%' contains invalid placeholders",
    );
    // @ts-expect-error
    expect(command.validateTranslationPattern('/resources/%two_letters_code%/%original_file_name%')).toBeUndefined();
    // @ts-expect-error - empty is allowed
    expect(command.validateTranslationPattern('')).toBeUndefined();
  });

  test('re-prompts the token after an authorization failure', async () => {
    const command = new InitCommand(() => createOutput(globalOptions)) as InitCommand & Record<string, unknown>;
    const output = createOutput(globalOptions);
    const errorSpy = spyOn(output, 'error');

    let tokenCall = 0;
    // @ts-expect-error - stub the interactive prompt: bad token first, valid one second
    command.getToken = async () => (tokenCall++ === 0 ? 'bad-token' : 'good-token');

    let authCall = 0;
    // @ts-expect-error
    command.getAuthorizedUser = async () => {
      if (authCall++ === 0) {
        throw new AuthorizationError("Couldn't authorize. Check your 'api_token'");
      }
      return { data: { id: 1 } };
    };

    // @ts-expect-error - exercising the private promptForVerifiedToken
    const result = await command.promptForVerifiedToken('https://api.crowdin.com', output);

    expect(result.token).toBe('good-token');
    expect(tokenCall).toBe(2);
    expect(errorSpy).toHaveBeenCalledWith("Couldn't authorize. Check your 'api_token'");
  });

  test('does not re-prompt the token on a non-authorization error', async () => {
    const command = new InitCommand(() => createOutput(globalOptions)) as InitCommand & Record<string, unknown>;
    const output = createOutput(globalOptions);

    let tokenCall = 0;
    // @ts-expect-error
    command.getToken = async () => {
      tokenCall++;
      return 'some-token';
    };
    // @ts-expect-error
    command.getAuthorizedUser = async () => {
      throw new CliError('Rate limit exceeded', 1, true);
    };

    // @ts-expect-error - exercising the private promptForVerifiedToken
    await expect(command.promptForVerifiedToken('https://api.crowdin.com', output)).rejects.toThrow(
      'Rate limit exceeded',
    );
    expect(tokenCall).toBe(1);
  });

  test('fails when no projects with manager access exist', async () => {
    const command = new InitCommand(() => createOutput(globalOptions)) as InitCommand & Record<string, unknown>;
    const apiClient = {
      projectsGroupsApi: {
        withFetchAll: () => ({ listProjects: async () => ({ data: [] }) }),
      },
    };

    // @ts-expect-error - exercising the private selectProject with a stub client
    const promise = command.selectProject(apiClient, { ...globalOptions }, createOutput(globalOptions));

    await expect(promise).rejects.toThrow('No projects with manager access found');
  });

  test('reports the authorized user on the spinner', async () => {
    const command = new InitCommand(() => createOutput(globalOptions)) as InitCommand & Record<string, unknown>;
    const output = createOutput(globalOptions);
    const spinner = spyOn(output, 'spinner');
    const apiClient = {
      usersApi: { getAuthenticatedUser: async () => ({ data: { id: 1, username: 'agent' } }) },
    };

    // @ts-expect-error - exercising the private getAuthorizedUser with a stub client
    const user = await command.getAuthorizedUser(apiClient, output);

    expect(user.data.username).toBe('agent');
    expect(spinner).toHaveBeenCalledWith('authorization', 'stop', 'Authorized as agent');
  });

  test('reports a rejected token on the spinner', async () => {
    const command = new InitCommand(() => createOutput(globalOptions)) as InitCommand & Record<string, unknown>;
    const output = createOutput(globalOptions);
    const spinner = spyOn(output, 'spinner');
    const apiClient = {
      usersApi: {
        getAuthenticatedUser: async () => {
          throw new CrowdinError('Unauthorized', 401, {});
        },
      },
    };

    // @ts-expect-error - exercising the private getAuthorizedUser with a stub client
    await expect(command.getAuthorizedUser(apiClient, output)).rejects.toBeInstanceOf(AuthorizationError);
    expect(spinner).toHaveBeenCalledWith('authorization', 'error', "Couldn't authorize. Check your 'api_token'");
  });
});
