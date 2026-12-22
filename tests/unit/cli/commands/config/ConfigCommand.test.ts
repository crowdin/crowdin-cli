import { afterEach, beforeEach, describe, expect, mock, spyOn, test } from 'bun:test';
import { mkdtemp } from 'node:fs/promises';
import os, { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Client } from '@crowdin/crowdin-api-client';
import type { Command } from 'commander';
import ConfigCommand from '@/cli/commands/config/ConfigCommand.ts';
import { createGetConfig } from '@/cli/di/config.ts';
import CliError from '@/cli/errors/CliError.ts';
import type { GlobalOptions } from '@/cli/options.ts';
import { createOutput, type Output } from '@/cli/output.ts';
import { LanguageService } from '@/cli/services/LanguageService.ts';
import { ProjectService } from '@/cli/services/ProjectService.ts';
import { ConfigSchema, type ProjectConfig } from '@/lib/config.ts';

const globalOptions: GlobalOptions = {
  verbose: false,
  config: '',
  colors: false,
  progress: false,
  output: 'json',
};

const createCommandContext = (options: GlobalOptions & { config: string }) => {
  return {
    optsWithGlobals: () => options,
    args: [],
    options: [],
  } as unknown as Command;
};

function configYaml(languagesMapping?: Record<string, Record<string, string>>): string {
  const mapping = languagesMapping
    ? `\n    languages_mapping:\n${Object.entries(languagesMapping)
        .map(
          ([placeholder, codes]) =>
            `      ${placeholder}:\n${Object.entries(codes)
              .map(([code, value]) => `        ${code}: ${value}`)
              .join('\n')}`,
        )
        .join('\n')}`
    : '';

  return [
    'project_id: 123',
    `api_token: ${'a'.repeat(80)}`,
    'base_url: https://api.crowdin.com',
    'files:',
    '  - source: /src/*.json',
    '    translation: /locale/%two_letters_code%/%original_file_name%',
  ]
    .join('\n')
    .concat(mapping);
}

describe('ConfigCommand lint', () => {
  let apiClient: Client;
  let output: Output;
  let projectService: ProjectService;
  let languageService: LanguageService;
  let tempDir: string;

  beforeEach(async () => {
    apiClient = new Client({ token: 'a'.repeat(80) });
    output = createOutput(globalOptions);
    projectService = new ProjectService(apiClient, output, 123);
    languageService = new LanguageService(apiClient);
    tempDir = await mkdtemp(join(tmpdir(), 'crowdin-config-command-'));

    spyOn(console, 'log').mockImplementation(() => {});
    spyOn(console, 'table').mockImplementation(() => {});

    // Isolate token-file discovery from the real ~/.crowdin.yml (tempDir has none).
    spyOn(os, 'homedir').mockReturnValue(tempDir);

    // lint scans the config directory for matching source files, so the `/src/*.json` pattern needs a hit.
    await Bun.write(join(tempDir, 'src/messages.json'), '{}');
  });

  afterEach(() => {
    mock.restore();
  });

  const createConfigCommand = () =>
    new ConfigCommand(
      createGetConfig(() => output).getProjectConfig,
      () => output,
      async () => projectService,
      async () => languageService,
    );

  const writeConfig = async (languagesMapping?: Record<string, Record<string, string>>) => {
    const configPath = join(tempDir, 'crowdin.yml');
    await Bun.write(configPath, configYaml(languagesMapping));
    return configPath;
  };

  test('passes when every languages_mapping code is a supported Crowdin language', async () => {
    const supported = spyOn(languageService, 'listSupportedLanguages').mockResolvedValue([
      { id: 'uk' },
      { id: 'fr' },
    ] as never);
    const success = spyOn(output, 'success');
    const configPath = await writeConfig({ two_letters_code: { uk: 'ua' } });

    await createConfigCommand().lintAction(createCommandContext({ ...globalOptions, config: configPath }));

    expect(supported).toHaveBeenCalled();
    expect(success).toHaveBeenCalledWith('Your configuration file looks good');
  });

  test('fails when a languages_mapping code is not a supported Crowdin language', async () => {
    spyOn(languageService, 'listSupportedLanguages').mockResolvedValue([{ id: 'uk' }] as never);
    const configPath = await writeConfig({ two_letters_code: { xx: 'zz' } });

    const promise = createConfigCommand().lintAction(createCommandContext({ ...globalOptions, config: configPath }));

    await expect(promise).rejects.toBeInstanceOf(CliError);
    await expect(promise).rejects.toThrow('https://developer.crowdin.com/language-codes');
  });

  test('fails when a source pattern matches no files on disk', async () => {
    const configPath = join(tempDir, 'crowdin.yml');
    await Bun.write(configPath, configYaml().replace('/src/*.json', '/missing/*.json'));

    const promise = createConfigCommand().lintAction(createCommandContext({ ...globalOptions, config: configPath }));

    await expect(promise).rejects.toBeInstanceOf(CliError);
    await expect(promise).rejects.toThrow("No source files found for '/missing/*.json'");
  });

  test('reports an invalid configuration with its title once', async () => {
    const configPath = join(tempDir, 'crowdin.yml');
    await Bun.write(configPath, `base_path: missing\n${configYaml()}`);

    const promise = createConfigCommand().lintAction(createCommandContext({ ...globalOptions, config: configPath }));

    await expect(promise).rejects.toThrow(
      /^Configuration file is invalid\. Check the following parameters in your configuration file:\n\t- The base path '.*missing' was not found/,
    );
  });

  test('skips the supported-languages API call when no file declares languages_mapping', async () => {
    const supported = spyOn(languageService, 'listSupportedLanguages').mockResolvedValue([] as never);
    const success = spyOn(output, 'success');
    const configPath = await writeConfig();

    await createConfigCommand().lintAction(createCommandContext({ ...globalOptions, config: configPath }));

    expect(supported).not.toHaveBeenCalled();
    expect(success).toHaveBeenCalledWith('Your configuration file looks good');
  });
});

describe('ConfigCommand sources', () => {
  let apiClient: Client;
  let output: Output;
  let projectService: ProjectService;
  let languageService: LanguageService;
  let tempDir: string;

  beforeEach(async () => {
    apiClient = new Client({ token: 'a'.repeat(80) });
    output = createOutput(globalOptions);
    projectService = new ProjectService(apiClient, output, 123);
    languageService = new LanguageService(apiClient);
    tempDir = await mkdtemp(join(tmpdir(), 'crowdin-config-sources-'));

    spyOn(projectService, 'loadProject').mockResolvedValue({ targetLanguages: [] } as never);
    spyOn(console, 'log').mockImplementation(() => {});
    spyOn(console, 'table').mockImplementation(() => {});

    await Bun.write(join(tempDir, 'src/foo/a.json'), '{}');
    await Bun.write(join(tempDir, 'src/bar/b.json'), '{}');
  });

  afterEach(() => {
    mock.restore();
  });

  const buildConfig = (overrides: Record<string, unknown> = {}): ProjectConfig =>
    ConfigSchema.parse({
      projectId: 123,
      apiToken: 'a'.repeat(80),
      basePath: tempDir,
      baseUrl: 'https://api.crowdin.com',
      files: [{ source: '/**/*.json', translation: '/l/%two_letters_code%/%original_file_name%' }],
      ...overrides,
    }) as ProjectConfig;

  const runSources = async (config: ProjectConfig, options: Partial<GlobalOptions & { tree: boolean }> = {}) => {
    const commandOptions = { ...globalOptions, config: '', ...options } as GlobalOptions & { config: string };

    // The output has to be built for the format under test: --tree is text-only rendering.
    output = createOutput(commandOptions);

    const list = spyOn(output, 'list');
    const log = spyOn(output, 'log');
    const command = new ConfigCommand(
      async () => config,
      () => output,
      async () => projectService,
      async () => languageService,
    );

    await command.listSourcesAction(createCommandContext(commandOptions));
    return { list, log };
  };

  test('strips the common parent directory when preserve_hierarchy is off', async () => {
    const { list } = await runSources(buildConfig());

    expect(list).toHaveBeenCalledWith(['bar/b.json', 'foo/a.json'], expect.anything(), expect.anything());
  });

  test('keeps the full hierarchy when preserve_hierarchy is on', async () => {
    const { list } = await runSources(buildConfig({ preserveHierarchy: true }));

    expect(list).toHaveBeenCalledWith(['src/bar/b.json', 'src/foo/a.json'], expect.anything(), expect.anything());
  });

  test('renders a tree with --tree', async () => {
    const { list, log } = await runSources(buildConfig(), { tree: true, output: 'text' });

    expect(list).not.toHaveBeenCalled();
    expect(log).toHaveBeenCalled();
  });

  test('--tree is ignored under a machine --output so the format stays parseable', async () => {
    const { list, log } = await runSources(buildConfig(), { tree: true, output: 'json' });

    expect(log).not.toHaveBeenCalled();
    expect(list).toHaveBeenCalledWith(['bar/b.json', 'foo/a.json'], expect.anything(), expect.anything());
  });

  test('expands language placeholders in ignore patterns with the project languages', async () => {
    spyOn(projectService, 'loadProject').mockResolvedValue({
      targetLanguages: [{ id: 'uk', twoLettersCode: 'uk' }],
    } as never);
    await Bun.write(join(tempDir, 'src/uk/c.json'), '{}');

    const { list } = await runSources(
      buildConfig({
        preserveHierarchy: true,
        files: [
          {
            source: '/**/*.json',
            translation: '/l/%two_letters_code%/%original_file_name%',
            ignore: ['/src/%two_letters_code%/**'],
          },
        ],
      }),
    );

    expect(list).toHaveBeenCalledWith(['src/bar/b.json', 'src/foo/a.json'], expect.anything(), expect.anything());
  });
});

describe('ConfigCommand translations', () => {
  let apiClient: Client;
  let output: Output;
  let projectService: ProjectService;
  let languageService: LanguageService;
  let tempDir: string;

  const managerProject = {
    translateDuplicates: 'hide',
    targetLanguages: [{ id: 'uk', twoLettersCode: 'uk' }],
    languageMapping: {},
    inContext: true,
    inContextPseudoLanguage: { id: 'en-UD', twoLettersCode: 'ie' },
  };

  beforeEach(async () => {
    apiClient = new Client({ token: 'a'.repeat(80) });
    output = createOutput(globalOptions);
    projectService = new ProjectService(apiClient, output, 123);
    languageService = new LanguageService(apiClient);
    tempDir = await mkdtemp(join(tmpdir(), 'crowdin-config-translations-'));

    spyOn(console, 'log').mockImplementation(() => {});
    spyOn(console, 'table').mockImplementation(() => {});

    await Bun.write(join(tempDir, 'a.json'), '{}');
    await Bun.write(join(tempDir, 'b.json'), '{}');
  });

  afterEach(() => {
    mock.restore();
  });

  const run = async (
    project: unknown,
    options: Partial<GlobalOptions & { tree: boolean }> = {},
    files: unknown[] = [{ source: '/**/*.json', translation: '/l/%two_letters_code%/%original_file_name%' }],
  ) => {
    spyOn(projectService, 'loadProject').mockResolvedValue(project as never);

    const commandOptions = { ...globalOptions, config: '', ...options } as GlobalOptions & { config: string };

    // The output has to be built for the format under test: --tree is text-only rendering.
    output = createOutput(commandOptions);

    const config = (): ProjectConfig =>
      ConfigSchema.parse({
        projectId: 123,
        apiToken: 'a'.repeat(80),
        basePath: tempDir,
        baseUrl: 'https://api.crowdin.com',
        files,
      }) as ProjectConfig;
    const list = spyOn(output, 'list');
    const warning = spyOn(output, 'warning');
    const log = spyOn(output, 'log');
    const error = spyOn(output, 'error');
    const command = new ConfigCommand(
      async () => config(),
      () => output,
      async () => projectService,
      async () => languageService,
    );

    // Returned rather than propagated so a test can assert on what was printed before the throw.
    const thrown = await command.listTranslationsAction(createCommandContext(commandOptions)).catch((cause) => cause);

    return { list, warning, log, error, thrown };
  };

  test('lists translations including the in-context pseudo-language', async () => {
    const { list } = await run(managerProject);

    expect(list).toHaveBeenCalledWith(
      ['l/ie/a.json', 'l/ie/b.json', 'l/uk/a.json', 'l/uk/b.json'],
      expect.anything(),
      expect.anything(),
    );
  });

  // Each group's own sources resolve against that group's `translation`.
  test('lists a path per group when two groups match the same file', async () => {
    const { list } = await run(managerProject, {}, [
      { source: '/**/*.json', translation: '/l/%two_letters_code%/%original_file_name%' },
      { source: '/a.json', translation: '/second/%two_letters_code%/%original_file_name%' },
    ]);

    expect(list).toHaveBeenCalledWith(
      ['l/ie/a.json', 'l/ie/b.json', 'l/uk/a.json', 'l/uk/b.json', 'second/ie/a.json', 'second/uk/a.json'],
      expect.anything(),
      expect.anything(),
    );
  });

  test('resolves a file through the group that owns it, not one that ignores it', async () => {
    await Bun.write(join(tempDir, 'emails', 'welcome.json'), '{}');

    const { list } = await run(managerProject, {}, [
      { source: '/**/*.json', ignore: ['/emails/**'], translation: '/l/%two_letters_code%/%original_file_name%' },
      { source: '/emails/**/*.json', translation: '/emails/%two_letters_code%/%original_file_name%' },
    ]);

    // The first group ignores it, so it must not appear under `l/`.
    expect(list).toHaveBeenCalledWith(
      ['emails/ie/welcome.json', 'emails/uk/welcome.json', 'l/ie/a.json', 'l/ie/b.json', 'l/uk/a.json', 'l/uk/b.json'],
      expect.anything(),
      expect.anything(),
    );
  });

  test('warns and lists nothing without manager access', async () => {
    const { list, warning } = await run(
      { data: { targetLanguages: [{ id: 'uk', twoLettersCode: 'uk' }] } },
      { output: 'text' },
    );

    expect(warning).toHaveBeenCalledTimes(1);
    expect(list).not.toHaveBeenCalled();
  });

  // A machine format gets the refusal as a diagnostic and a 103 exit, not a warning and exit 0 —
  // otherwise the empty stdout is indistinguishable from a project with no translations.
  test.each(['plain', 'json', 'toon'])('throws Forbidden without manager access in %s output', async (format) => {
    const { error, list, thrown } = await run({ data: { targetLanguages: [] } }, { output: format });

    expect(thrown).toBeInstanceOf(CliError);
    expect(list).not.toHaveBeenCalled();

    // Only plain prints its own record; json/toon get the top-level handler's.
    if (format === 'plain') {
      expect(error).toHaveBeenCalledWith(
        'You must have manager or developer role in the project to perform this action',
      );
    } else {
      expect(error).not.toHaveBeenCalled();
    }
  });

  test('renders a tree with --tree', async () => {
    const { list, log } = await run(managerProject, { tree: true, output: 'text' });

    expect(list).not.toHaveBeenCalled();
    expect(log).toHaveBeenCalled();
  });

  test('--tree is ignored under a machine --output so the format stays parseable', async () => {
    const { list, log } = await run(managerProject, { tree: true, output: 'json' });

    expect(log).not.toHaveBeenCalled();
    expect(list).toHaveBeenCalledWith(
      ['l/ie/a.json', 'l/ie/b.json', 'l/uk/a.json', 'l/uk/b.json'],
      expect.anything(),
      expect.anything(),
    );
  });
});
