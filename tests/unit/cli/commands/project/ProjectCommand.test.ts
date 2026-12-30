import { afterEach, beforeEach, describe, expect, mock, spyOn, test } from 'bun:test';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import { join } from 'node:path';
import { Client } from '@crowdin/crowdin-api-client';
import type { Command } from 'commander';
import { buildCommand } from '@/cli/builder.ts';
import ProjectCommand from '@/cli/commands/project/ProjectCommand.ts';
import { createGetConfig } from '@/cli/di/config.ts';
import { createGetProjectService } from '@/cli/di/services.ts';
import CliError from '@/cli/errors/CliError.ts';
import type { GlobalOptions } from '@/cli/options.ts';
import { createOutput, type Output } from '@/cli/output.ts';
import { ProjectService } from '@/cli/services/ProjectService.ts';
import type { ProjectConfig } from '@/lib/config.ts';

const config: ProjectConfig = {
  projectId: 123,
  apiToken: 'a'.repeat(80),
  basePath: '.',
  baseUrl: 'https://api.crowdin.com',
  preserveHierarchy: true,
  ignoreHiddenFiles: true,
  files: [
    {
      source: '/resources/en/*.json',
      translation: '/resources/%locale%/%original_file_name%',
    },
  ],
};

describe('ProjectCommand', () => {
  let commandContext: Command & { args?: string[] };
  let apiClient: Client;
  let output: Output;
  let projectService: ProjectService;
  const globalOptions: GlobalOptions = {
    verbose: false,
    config: '',
    colors: false,
    progress: false,
    output: 'json',
  };

  const createCommandContext = (options: unknown, args: string[] = []) => {
    return {
      optsWithGlobals: () => options,
      args,
    } as unknown as Command & { args?: string[] };
  };

  beforeEach(() => {
    apiClient = new Client({ token: config.apiToken ?? '' });
    output = createOutput(globalOptions);
    projectService = new ProjectService(apiClient, output, config.projectId);
    commandContext = createCommandContext(globalOptions);

    spyOn(console, 'log').mockImplementation(() => {});
    spyOn(console, 'table').mockImplementation(() => {});
    spyOn(Bun, 'spawn').mockImplementation(() => ({}) as never);
  });

  afterEach(() => {
    mock.restore();
  });

  const createProjectCommand = () => {
    return new ProjectCommand(
      () => output,
      async () => projectService,
    );
  };

  test('delegates default action to command help', async () => {
    const projectCommand = createProjectCommand();
    const help = mock(() => {});
    const helpCommand = { help, optsWithGlobals: () => ({}) } as unknown as Command;

    await projectCommand.defaultAction(helpCommand);

    expect(help).toHaveBeenCalledTimes(1);
  });

  test('opens current project in browser', async () => {
    const projectCommand = createProjectCommand();

    spyOn(os, 'platform').mockReturnValue('darwin');
    spyOn(projectService, 'loadProject').mockResolvedValue({
      id: 123,
      webUrl: 'https://crowdin.com/project/demo',
    } as never);

    await projectCommand.browseAction(commandContext);

    expect(Bun.spawn).toHaveBeenCalledWith(['open', 'https://crowdin.com/project/demo']);
  });

  test('warns instead of claiming success when no browser opens', async () => {
    // Text format so both messages are observable: success() is gated to text, warning() goes to
    // stderr in every format.
    const textOutput = createOutput({ ...globalOptions, output: 'text' });
    const projectCommand = new ProjectCommand(
      () => textOutput,
      async () => projectService,
    );

    spyOn(os, 'platform').mockReturnValue('linux');
    spyOn(Bun, 'spawn').mockImplementation(() => {
      throw new Error('Executable not found in $PATH: "xdg-open"');
    });
    spyOn(projectService, 'loadProject').mockResolvedValue({
      id: 123,
      webUrl: 'https://crowdin.com/project/demo',
    } as never);
    const error = spyOn(process.stderr, 'write').mockImplementation(() => true);

    await projectCommand.browseAction(commandContext);

    expect(error.mock.calls.flat().join('\n')).toContain(
      "Couldn't open a browser. Visit https://crowdin.com/project/demo to open the project",
    );
    expect(console.log).not.toHaveBeenCalled();
  });

  test('lists projects with manager access', async () => {
    const projectCommand = createProjectCommand();

    spyOn(apiClient.projectsGroupsApi, 'listProjects').mockResolvedValue({
      data: [{ data: { id: 1, name: 'Docs' } }, { data: { id: 2, name: 'Website' } }],
    } as never);

    await projectCommand.listAction(commandContext);

    expect(console.log).toHaveBeenCalledWith(
      JSON.stringify(
        [
          { id: 1, name: 'Docs' },
          { id: 2, name: 'Website' },
        ],
        null,
        2,
      ),
    );
  });

  test('prints one line per project in text format', async () => {
    output = createOutput({ ...globalOptions, output: 'text' });
    const projectCommand = createProjectCommand();

    spyOn(apiClient.projectsGroupsApi, 'listProjects').mockResolvedValue({
      data: [{ data: { id: 1, name: 'Docs' } }],
    } as never);

    await projectCommand.listAction(createCommandContext({ ...globalOptions, output: 'text' }));

    expect(console.log).toHaveBeenCalledWith(expect.stringContaining('#1 Docs'));
  });

  // Line rendering itself is covered in views.test.ts; this only pins that --verbose picks the verbose view.
  test('switches to the verbose view with --verbose', async () => {
    output = createOutput({ ...globalOptions, output: 'text' });
    const projectCommand = createProjectCommand();

    commandContext = createCommandContext({
      ...globalOptions,
      output: 'text',
      verbose: true,
    });

    spyOn(apiClient.projectsGroupsApi, 'listProjects').mockResolvedValue({
      data: [
        {
          data: {
            id: 1,
            name: 'Docs',
            type: 1,
            visibility: 'OPEN',
            lastActivity: '2025-01-01T10:00:00.000Z',
          },
        },
      ],
    } as never);

    await projectCommand.listAction(commandContext);

    expect(console.log).toHaveBeenCalledWith(
      expect.stringContaining('#1 Docs string-based open 2025-01-01T10:00:00.000Z'),
    );
  });

  test('adds project with requested options', async () => {
    const projectCommand = createProjectCommand();
    const addProject = spyOn(apiClient.projectsGroupsApi, 'addProject').mockResolvedValue({
      data: { id: 77, name: 'New Project' },
    } as never);

    commandContext = createCommandContext(
      {
        ...globalOptions,
        sourceLanguage: 'uk',
        language: ['fr', 'de'],
        public: true,
        stringBased: true,
      },
      ['New Project'],
    );

    await projectCommand.addAction(commandContext);

    // No identifier: the API derives one from the name. Sending `name` verbatim broke every name
    // the identifier rules reject — 'CLI 27' failed on the space alone.
    expect(addProject).toHaveBeenCalledWith({
      name: 'New Project',
      sourceLanguageId: 'uk',
      targetLanguageIds: ['fr', 'de'],
      visibility: 'open',
      type: 1,
    });
  });

  test('does not send visibility when adding enterprise project', async () => {
    const enterpriseApiClient = new Client({ token: config.apiToken ?? '', organization: 'acme' });
    const enterpriseProjectService = new ProjectService(enterpriseApiClient, output, config.projectId);
    const projectCommand = new ProjectCommand(
      () => output,
      async () => enterpriseProjectService,
    );
    const addProject = spyOn(enterpriseApiClient.projectsGroupsApi, 'addProject').mockResolvedValue({
      data: { id: 77, name: 'New Project' },
    } as never);

    commandContext = createCommandContext(
      {
        ...globalOptions,
        sourceLanguage: 'uk',
        language: ['fr', 'de'],
        public: true,
      },
      ['New Project'],
    );

    await projectCommand.addAction(commandContext);

    expect(addProject).toHaveBeenCalledWith({
      name: 'New Project',
      sourceLanguageId: 'uk',
      targetLanguageIds: ['fr', 'de'],
    });
  });

  // Prints the id alone, unlike the listing it shares its text line with.
  test('echoes the bare id in plain', async () => {
    const plainOutput = createOutput({ ...globalOptions, output: 'plain' });
    const projectCommand = new ProjectCommand(
      () => plainOutput,
      async () => new ProjectService(apiClient, plainOutput, config.projectId),
    );

    spyOn(apiClient.projectsGroupsApi, 'addProject').mockResolvedValue({
      data: { id: 77, name: 'New Project' },
    } as never);
    const logSpy = spyOn(console, 'log');

    commandContext = createCommandContext(
      { ...globalOptions, output: 'plain', sourceLanguage: 'uk', language: ['fr'] },
      ['New Project'],
    );

    await projectCommand.addAction(commandContext);

    expect(logSpy).toHaveBeenCalledWith('77');
  });

  test('requires project name', async () => {
    const projectCommand = createProjectCommand();

    commandContext = createCommandContext(globalOptions);

    await expect(projectCommand.addAction(commandContext)).rejects.toThrow(new CliError('Project name is required'));
  });

  // Real option parsing and config loading in a directory with no crowdin.yml: the token is all there is.
  describe('with a token alone', () => {
    let emptyDir: string;

    beforeEach(async () => {
      emptyDir = await mkdtemp(join(os.tmpdir(), 'crowdin-project-'));
      spyOn(os, 'homedir').mockReturnValue(emptyDir);
      spyOn(process, 'cwd').mockReturnValue(emptyDir);
    });

    afterEach(async () => {
      await rm(emptyDir, { recursive: true, force: true });
    });

    const run = (...args: string[]) => {
      const getOutput = () => output;
      const { getConfig } = createGetConfig(getOutput);
      const getProjectService = createGetProjectService(async () => apiClient, getOutput, getConfig);
      const command = buildCommand(new ProjectCommand(getOutput, getProjectService).getDefinition());

      return command.parseAsync([...args, '--token', 'a'.repeat(80)], { from: 'user' });
    };

    // -i is what scripts had to pass before; it must keep working.
    test.each([[[]], [['-i', '1']]])('lists projects (extra options: %p)', async (extra) => {
      const listProjects = spyOn(apiClient.projectsGroupsApi, 'listProjects').mockResolvedValue({
        data: [{ data: { id: 1, name: 'Docs' } }],
      } as never);

      await run('list', ...extra);

      expect(listProjects).toHaveBeenCalledTimes(1);
      expect(console.log).toHaveBeenCalledWith(JSON.stringify([{ id: 1, name: 'Docs' }], null, 2));
    });

    test.each([[[]], [['-i', '1']]])('adds a project (extra options: %p)', async (extra) => {
      const addProject = spyOn(apiClient.projectsGroupsApi, 'addProject').mockResolvedValue({
        data: { id: 77, name: 'New Project' },
      } as never);

      await run('add', 'New Project', '-l', 'fr', ...extra);

      expect(addProject).toHaveBeenCalledWith({
        name: 'New Project',
        sourceLanguageId: 'en',
        targetLanguageIds: ['fr'],
        visibility: 'private',
      });
    });

    test('still requires a project ID to browse', async () => {
      const getProject = spyOn(apiClient.projectsGroupsApi, 'getProject');

      await expect(run('browse')).rejects.toThrow("Required option 'project_id' is missing");
      expect(getProject).not.toHaveBeenCalled();
    });
  });
});
