import { afterEach, beforeEach, describe, expect, mock, spyOn, test } from 'bun:test';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { ScreenshotsModel } from '@crowdin/crowdin-api-client';
import type { BunFile } from 'bun';
import type { Command } from 'commander';
import ScreenshotCommand from '@/cli/commands/screenshot/ScreenshotCommand.ts';
import CliError from '@/cli/errors/CliError.ts';
import type { GlobalOptions } from '@/cli/options.ts';
import { createOutput, type Output } from '@/cli/output.ts';
import type { BranchService } from '@/cli/services/BranchService.ts';
import type { DirectoryService } from '@/cli/services/DirectoryService.ts';
import type { FileService } from '@/cli/services/file/FileService.ts';
import type { LabelService } from '@/cli/services/LabelService.ts';
import type { ScreenshotService } from '@/cli/services/ScreenshotService.ts';
import type { StorageService } from '@/cli/services/StorageService.ts';

describe('ScreenshotCommand', () => {
  let output: Output;
  let tempDirectory: string;
  let screenshotService: {
    list: ReturnType<typeof mock<ScreenshotService['list']>>;
    findAllByName: ReturnType<typeof mock<ScreenshotService['findAllByName']>>;
    get: ReturnType<typeof mock<ScreenshotService['get']>>;
    upload: ReturnType<typeof mock<ScreenshotService['upload']>>;
    update: ReturnType<typeof mock<ScreenshotService['update']>>;
    replaceLabels: ReturnType<typeof mock<ScreenshotService['replaceLabels']>>;
    replaceTags: ReturnType<typeof mock<ScreenshotService['replaceTags']>>;
    delete: ReturnType<typeof mock<ScreenshotService['delete']>>;
    isAutoTagInProgressError: ReturnType<typeof mock<ScreenshotService['isAutoTagInProgressError']>>;
  };
  let branchService: { resolveBranch: ReturnType<typeof mock<BranchService['resolveBranch']>> };
  let fileService: { resolveFileIds: ReturnType<typeof mock<FileService['resolveFileIds']>> };
  let directoryService: { resolveDirectoryId: ReturnType<typeof mock<DirectoryService['resolveDirectoryId']>> };
  let labelService: {
    resolveLabelIds: ReturnType<typeof mock<LabelService['resolveLabelIds']>>;
    list: ReturnType<typeof mock<LabelService['list']>>;
  };
  let storageService: { addStorage: ReturnType<typeof mock<StorageService['addStorage']>> };
  const globalOptions: GlobalOptions = {
    verbose: false,
    config: '',
    colors: false,
    progress: false,
    output: 'json',
  };

  const createCommandContext = (
    globalCommandOptions: unknown,
    args: string[] = [],
    commandOptions: unknown = globalCommandOptions,
  ) => {
    return {
      optsWithGlobals: () => globalCommandOptions,
      opts: () => commandOptions,
      args,
      help: mock(() => {}),
    } as unknown as Command;
  };

  const createScreenshotCommand = () => {
    return new ScreenshotCommand(
      () => output,
      async () => screenshotService as unknown as ScreenshotService,
      async () => storageService as unknown as StorageService,
      async () => branchService as unknown as BranchService,
      async () => directoryService as unknown as DirectoryService,
      async () => fileService as unknown as FileService,
      async () => labelService as unknown as LabelService,
    );
  };

  // json/toon carry what the text line shows: id, tag count, name.
  const asJson = ({ id, tagsCount, name }: ScreenshotsModel.Screenshot) => ({ id, tagsCount, name });

  const createScreenshot = (id: number, name: string, tagsCount = 0): ScreenshotsModel.Screenshot => ({
    id,
    userId: 1,
    url: `https://example.com/${name}`,
    webUrl: `https://crowdin.com/screenshots/${id}`,
    name,
    size: {
      width: 100,
      height: 100,
    },
    tagsCount,
    tags: [],
    labels: [],
    labelIds: [],
    createdAt: '',
    updatedAt: '',
  });

  beforeEach(async () => {
    output = createOutput(globalOptions);
    tempDirectory = await mkdtemp(path.join(os.tmpdir(), 'screenshot-command-'));

    screenshotService = {
      list: mock(async () => []),
      findAllByName: mock(async () => []),
      get: mock(async () => null),
      upload: mock(async () => createScreenshot(10, 'screen.png')),
      update: mock(async () => createScreenshot(10, 'screen.png')),
      replaceLabels: mock(async () => createScreenshot(10, 'screen.png')),
      replaceTags: mock(async () => {}),
      delete: mock(async () => {}),
      isAutoTagInProgressError: mock(() => false),
    };
    branchService = { resolveBranch: mock(async () => undefined) };
    fileService = { resolveFileIds: mock(async () => ({ fileIds: [], missingPaths: [] })) };
    directoryService = { resolveDirectoryId: mock(async () => undefined) };
    labelService = { resolveLabelIds: mock(async () => undefined), list: mock(async () => []) };
    storageService = {
      addStorage: mock(
        async (_file: BunFile) =>
          ({ id: 44, fileName: 'mock-upload.png' }) as Awaited<ReturnType<StorageService['addStorage']>>,
      ),
    };

    spyOn(console, 'log').mockImplementation(() => {});
    spyOn(console, 'table').mockImplementation(() => {});
  });

  afterEach(async () => {
    await rm(tempDirectory, { recursive: true, force: true });
    mock.restore();
  });

  test('defaultAction calls command help', async () => {
    const cmd = createScreenshotCommand();
    const commandContext = createCommandContext(globalOptions);

    await cmd.defaultAction(commandContext);

    expect(commandContext.help).toHaveBeenCalledTimes(1);
  });

  test('listAction prints empty message', async () => {
    const textOutput = createOutput({ ...globalOptions, output: 'text' });
    const infoSpy = spyOn(textOutput, 'info');
    const cmd = new ScreenshotCommand(
      () => textOutput,
      async () => screenshotService as unknown as ScreenshotService,
      async () => storageService as unknown as StorageService,
      async () => branchService as unknown as BranchService,
      async () => directoryService as unknown as DirectoryService,
      async () => fileService as unknown as FileService,
      async () => labelService as unknown as LabelService,
    );

    await cmd.listAction(createCommandContext({ ...globalOptions, output: 'text' }));

    expect(infoSpy).toHaveBeenCalledWith('No screenshot found');
  });

  test('listAction serializes the screenshots themselves in structured formats', async () => {
    const cmd = createScreenshotCommand();
    const screenshots = [createScreenshot(1, 'welcome.png', 4)];
    screenshotService.list.mockResolvedValue(screenshots);

    await cmd.listAction(createCommandContext(globalOptions));

    expect(console.log).toHaveBeenCalledWith(JSON.stringify(screenshots.map(asJson), null, 2));
  });

  test('listAction prints id, tag count and name per screenshot in text format', async () => {
    output = createOutput({ ...globalOptions, output: 'text' });
    const cmd = createScreenshotCommand();
    screenshotService.list.mockResolvedValue([createScreenshot(1, 'welcome.png', 4)]);

    await cmd.listAction(createCommandContext({ ...globalOptions, output: 'text' }));

    expect(console.log).toHaveBeenCalledWith(expect.stringContaining('#1 4 welcome.png'));
  });

  test('listAction prints id and name in plain format', async () => {
    output = createOutput({ ...globalOptions, output: 'plain' });
    const cmd = createScreenshotCommand();
    screenshotService.list.mockResolvedValue([createScreenshot(1, 'welcome.png', 4)]);

    await cmd.listAction(createCommandContext({ ...globalOptions, output: 'plain' }));

    expect(console.log).toHaveBeenCalledWith('1 welcome.png');
  });

  test('deleteAction validates id', async () => {
    const cmd = createScreenshotCommand();

    await expect(cmd.deleteAction(createCommandContext(globalOptions, []))).rejects.toThrow(
      new CliError('Screenshot id can not be empty'),
    );
    await expect(cmd.deleteAction(createCommandContext(globalOptions, ['abc']))).rejects.toThrow(
      new CliError('Screenshot id must be numeric'),
    );
  });

  test('deleteAction warns for missing screenshot', async () => {
    const textOutput = createOutput({ ...globalOptions, output: 'text' });
    const warningSpy = spyOn(textOutput, 'warning');
    const cmd = new ScreenshotCommand(
      () => textOutput,
      async () => screenshotService as unknown as ScreenshotService,
      async () => storageService as unknown as StorageService,
      async () => branchService as unknown as BranchService,
      async () => directoryService as unknown as DirectoryService,
      async () => fileService as unknown as FileService,
      async () => labelService as unknown as LabelService,
    );

    await cmd.deleteAction(createCommandContext({ ...globalOptions, output: 'text' }, ['101']));

    expect(warningSpy).toHaveBeenCalledWith("Couldn't find screenshot by the specified ID");
    expect(screenshotService.delete).not.toHaveBeenCalled();
  });

  test('deleteAction deletes existing screenshot', async () => {
    const textOutput = createOutput({ ...globalOptions, output: 'text' });
    const successSpy = spyOn(textOutput, 'success');
    const cmd = new ScreenshotCommand(
      () => textOutput,
      async () => screenshotService as unknown as ScreenshotService,
      async () => storageService as unknown as StorageService,
      async () => branchService as unknown as BranchService,
      async () => directoryService as unknown as DirectoryService,
      async () => fileService as unknown as FileService,
      async () => labelService as unknown as LabelService,
    );
    screenshotService.get.mockResolvedValue(createScreenshot(12, 'old.png'));

    await cmd.deleteAction(createCommandContext({ ...globalOptions, output: 'text' }, ['12']));

    expect(screenshotService.delete).toHaveBeenCalledWith(12);
    expect(successSpy).toHaveBeenCalledWith("Screenshot '#12 old.png' deleted successfully");
  });

  test('uploadAction validates required file argument', async () => {
    const cmd = createScreenshotCommand();

    await expect(cmd.uploadAction(createCommandContext(globalOptions))).rejects.toThrow(
      new CliError('Screenshot path can not be empty'),
    );
  });

  test('uploadAction validates image extension', async () => {
    const cmd = createScreenshotCommand();
    const localPath = path.join(tempDirectory, 'wrong.txt');
    await writeFile(localPath, 'invalid');

    await expect(cmd.uploadAction(createCommandContext(globalOptions, [localPath]))).rejects.toThrow(
      new CliError('Wrong format of the file. Supported formats: jpeg, jpg, png, gif'),
    );
  });

  test('uploadAction validates auto-tag option dependencies', async () => {
    const cmd = createScreenshotCommand();
    const localPath = path.join(tempDirectory, 'welcome.png');
    await writeFile(localPath, 'image');

    await expect(
      cmd.uploadAction(createCommandContext({ ...globalOptions, file: '/home/index.ts' }, [localPath])),
    ).rejects.toThrow(new CliError("'--auto-tag' is required for '--file' option"));
    await expect(
      cmd.uploadAction(createCommandContext({ ...globalOptions, branch: 'main' }, [localPath])),
    ).rejects.toThrow(new CliError("'--auto-tag' is required for '--branch' option"));
    await expect(
      cmd.uploadAction(createCommandContext({ ...globalOptions, directory: '/src' }, [localPath])),
    ).rejects.toThrow(new CliError("'--auto-tag' is required for '--directory' option"));
  });

  test('listAction accepts multiple string ids', async () => {
    const cmd = createScreenshotCommand();

    await cmd.listAction(createCommandContext({ ...globalOptions, stringId: [42, 43] }));

    expect(screenshotService.list).toHaveBeenCalledWith(expect.objectContaining({ stringIds: [42, 43] }));
  });

  test('listAction resolves label filters to ids and fails on unknown labels', async () => {
    const cmd = createScreenshotCommand();
    labelService.list = mock(async () => [
      { id: 1, title: 'web' },
      { id: 2, title: 'ios' },
    ]) as never;

    await cmd.listAction(createCommandContext({ ...globalOptions, label: ['web'], excludeLabel: ['ios'] }));

    expect(screenshotService.list).toHaveBeenCalledWith(
      expect.objectContaining({ labelIds: [1], excludeLabelIds: [2] }),
    );

    await expect(cmd.listAction(createCommandContext({ ...globalOptions, label: ['nope'] }))).rejects.toThrow(
      new CliError("Project doesn't contain the 'nope' label"),
    );
  });

  test('uploadAction updates existing screenshot and replaces tags when auto-tag enabled', async () => {
    const cmd = createScreenshotCommand();
    const localPath = path.join(tempDirectory, 'welcome.png');
    await writeFile(localPath, 'image');
    branchService.resolveBranch.mockResolvedValue({ id: 9, name: 'main' } as never);
    fileService.resolveFileIds.mockResolvedValue({ fileIds: [77], missingPaths: [] });
    screenshotService.findAllByName.mockResolvedValue([createScreenshot(55, 'welcome.png', 1)] as never);
    labelService.resolveLabelIds.mockResolvedValue([5]);
    screenshotService.get.mockResolvedValue(createScreenshot(55, 'welcome.png', 3) as never);

    await cmd.uploadAction(
      createCommandContext({ ...globalOptions, autoTag: true, file: '/src/app.ts', label: ['web'] }, [localPath]),
    );

    expect(labelService.resolveLabelIds).toHaveBeenCalledWith(['web']);
    expect(screenshotService.update).toHaveBeenCalledWith(
      55,
      expect.objectContaining({ name: 'welcome.png', storageId: 44, usePreviousTags: false }),
    );
    expect(screenshotService.replaceTags).toHaveBeenCalledWith(
      55,
      expect.objectContaining({ autoTag: true, fileId: 77 }),
    );
    expect(screenshotService.replaceLabels).toHaveBeenCalledWith(55, [5]);
    expect(console.log).toHaveBeenCalledWith(JSON.stringify(asJson(createScreenshot(55, 'welcome.png', 3)), null, 2));
  });

  test('uploadAction creates screenshot when no existing one found', async () => {
    const cmd = createScreenshotCommand();
    const localPath = path.join(tempDirectory, 'new.png');
    await writeFile(localPath, 'image');

    await cmd.uploadAction(createCommandContext(globalOptions, [localPath]));

    expect(screenshotService.upload).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'new.png', storageId: 44, autoTag: false }),
    );
    expect(console.log).toHaveBeenCalledWith(JSON.stringify(asJson(createScreenshot(10, 'screen.png')), null, 2));
  });

  test('uploadAction prints warning for auto-tag-in-progress API response', async () => {
    const textOutput = createOutput({ ...globalOptions, output: 'text' });
    const warningSpy = spyOn(textOutput, 'warning');
    const cmd = new ScreenshotCommand(
      () => textOutput,
      async () => screenshotService as unknown as ScreenshotService,
      async () => storageService as unknown as StorageService,
      async () => branchService as unknown as BranchService,
      async () => directoryService as unknown as DirectoryService,
      async () => fileService as unknown as FileService,
      async () => labelService as unknown as LabelService,
    );
    const localPath = path.join(tempDirectory, 'new.png');
    await writeFile(localPath, 'image');
    screenshotService.upload.mockRejectedValue(new Error('Auto tag is currently in progress'));
    screenshotService.isAutoTagInProgressError.mockReturnValue(true);

    await cmd.uploadAction(createCommandContext({ ...globalOptions, output: 'text' }, [localPath]));

    expect(warningSpy).toHaveBeenCalledWith(
      'Tags were not applied for new.png because auto tag is currently in progress',
    );
  });

  test('uploadAction warns instead of failing when auto-tag is in progress on update', async () => {
    const textOutput = createOutput({ ...globalOptions, output: 'text' });
    const warningSpy = spyOn(textOutput, 'warning');
    const cmd = new ScreenshotCommand(
      () => textOutput,
      async () => screenshotService as unknown as ScreenshotService,
      async () => storageService as unknown as StorageService,
      async () => branchService as unknown as BranchService,
      async () => directoryService as unknown as DirectoryService,
      async () => fileService as unknown as FileService,
      async () => labelService as unknown as LabelService,
    );
    const localPath = path.join(tempDirectory, 'welcome.png');
    await writeFile(localPath, 'image');
    screenshotService.findAllByName.mockResolvedValue([createScreenshot(55, 'welcome.png', 1)] as never);
    screenshotService.get.mockResolvedValue(createScreenshot(55, 'welcome.png', 1) as never);
    screenshotService.replaceTags.mockRejectedValue(new Error('Auto tag is currently in progress'));
    screenshotService.isAutoTagInProgressError.mockReturnValue(true);

    await cmd.uploadAction(createCommandContext({ ...globalOptions, output: 'text', autoTag: true }, [localPath]));

    expect(warningSpy).toHaveBeenCalledWith(
      'Tags were not applied for welcome.png because auto tag is currently in progress',
    );
    expect(screenshotService.get).toHaveBeenCalledWith(55);
  });

  test('uploadAction validates source file and directory path resolution', async () => {
    const cmd = createScreenshotCommand();
    const localPath = path.join(tempDirectory, 'new.png');
    await writeFile(localPath, 'image');
    fileService.resolveFileIds.mockResolvedValue({ fileIds: [], missingPaths: ['/missing.ts'] });
    directoryService.resolveDirectoryId.mockImplementation(async (directoryPath?: string) => {
      throw new CliError(`Project doesn't contain the '${directoryPath}' directory`);
    });

    await expect(
      cmd.uploadAction(createCommandContext({ ...globalOptions, autoTag: true, file: '/missing.ts' }, [localPath])),
    ).rejects.toThrow(new CliError("Project doesn't contain the '/missing.ts' file"));
    await expect(
      cmd.uploadAction(createCommandContext({ ...globalOptions, autoTag: true, directory: '/missing' }, [localPath])),
    ).rejects.toThrow(new CliError("Project doesn't contain the '/missing' directory"));
  });

  describe('uploadAction with a directory', () => {
    let folderPath: string;

    const writeImages = async (relativePaths: string[]) => {
      for (const relativePath of relativePaths) {
        await mkdir(path.dirname(path.join(folderPath, relativePath)), { recursive: true });
        await writeFile(path.join(folderPath, relativePath), 'image');
      }
    };

    beforeEach(async () => {
      folderPath = path.join(tempDirectory, 'images');
      await mkdir(folderPath);
      let nextId = 100;
      screenshotService.upload.mockImplementation(async (request) => createScreenshot(nextId++, request.name));
    });

    test('uploads every image recursively, skipping other and hidden files', async () => {
      await writeImages(['b.png', 'nested/a.JPG', 'notes.txt', '.hidden.png', '.cache/c.png']);

      await createScreenshotCommand().uploadAction(createCommandContext(globalOptions, [folderPath]));

      expect(screenshotService.upload.mock.calls.map(([request]) => request.name).sort()).toEqual(['a.JPG', 'b.png']);
      expect(screenshotService.list).toHaveBeenCalledTimes(1);
      expect(screenshotService.findAllByName).not.toHaveBeenCalled();
      // one sorted list, not an object per screenshot
      expect(console.log).toHaveBeenCalledTimes(1);
      expect(console.log).toHaveBeenCalledWith(
        JSON.stringify([createScreenshot(101, 'a.JPG'), createScreenshot(100, 'b.png')].map(asJson), null, 2),
      );
    });

    test('updates screenshots that already exist by name', async () => {
      await writeImages(['welcome.png', 'new.png']);
      screenshotService.list.mockResolvedValue([createScreenshot(55, 'welcome.png')]);
      screenshotService.get.mockResolvedValue(createScreenshot(55, 'welcome.png'));

      await createScreenshotCommand().uploadAction(createCommandContext(globalOptions, [folderPath]));

      expect(screenshotService.update).toHaveBeenCalledWith(55, expect.objectContaining({ name: 'welcome.png' }));
      expect(screenshotService.upload).toHaveBeenCalledTimes(1);
      expect(screenshotService.upload).toHaveBeenCalledWith(expect.objectContaining({ name: 'new.png' }));
    });

    test('streams a line per screenshot in text output', async () => {
      await writeImages(['a.png']);
      output = createOutput({ ...globalOptions, output: 'text' });

      await createScreenshotCommand().uploadAction(
        createCommandContext({ ...globalOptions, output: 'text' }, [folderPath]),
      );

      expect(console.log).toHaveBeenCalledWith(expect.stringContaining('#100 0 a.png'));
    });

    test('updates the oldest screenshot when the project has several with the same name', async () => {
      await writeImages(['welcome.png']);
      const warningSpy = spyOn(output, 'warning').mockImplementation(() => {});
      screenshotService.list.mockResolvedValue([
        createScreenshot(77, 'welcome.png'),
        createScreenshot(55, 'welcome.png'),
      ]);
      screenshotService.get.mockResolvedValue(createScreenshot(55, 'welcome.png'));

      await createScreenshotCommand().uploadAction(createCommandContext(globalOptions, [folderPath]));

      expect(screenshotService.update).toHaveBeenCalledWith(55, expect.objectContaining({ name: 'welcome.png' }));
      expect(warningSpy).toHaveBeenCalledWith("Found 2 screenshots named 'welcome.png', updating '#55'");
    });

    test('leaves out a screenshot whose creation hit an auto-tag in progress', async () => {
      await writeImages(['a.png']);
      const warningSpy = spyOn(output, 'warning').mockImplementation(() => {});
      screenshotService.upload.mockRejectedValue(new Error('Auto tag is currently in progress'));
      screenshotService.isAutoTagInProgressError.mockReturnValue(true);

      await createScreenshotCommand().uploadAction(createCommandContext(globalOptions, [folderPath]));

      expect(warningSpy).toHaveBeenCalledWith(
        'Tags were not applied for a.png because auto tag is currently in progress',
      );
      expect(console.log).toHaveBeenCalledWith(JSON.stringify([], null, 2));
    });

    test('rejects a directory without images', async () => {
      await writeImages(['notes.txt']);

      await expect(
        createScreenshotCommand().uploadAction(createCommandContext(globalOptions, [folderPath])),
      ).rejects.toThrow(
        new CliError(`No screenshots found in '${folderPath}'. Supported formats: jpeg, jpg, png, gif`),
      );
    });

    test('rejects images sharing a name before uploading anything', async () => {
      await writeImages(['login.png', 'mobile/login.png']);

      await expect(
        createScreenshotCommand().uploadAction(createCommandContext(globalOptions, [folderPath])),
      ).rejects.toThrow(
        new CliError(
          `Screenshot names must be unique, found images with the same name: ${path.join(
            folderPath,
            'login.png',
          )}, ${path.join(folderPath, 'mobile/login.png')}`,
        ),
      );
      expect(storageService.addStorage).not.toHaveBeenCalled();
    });

    test('uploads the rest when one image fails, then fails the run', async () => {
      await writeImages(['a.png', 'b.png', 'c.png']);
      const errorSpy = spyOn(output, 'error').mockImplementation(() => {});
      screenshotService.upload.mockImplementation(async (request) => {
        if (request.name === 'b.png') {
          throw new CliError('Screenshot was not uploaded. Boom');
        }

        return createScreenshot(1, request.name);
      });

      await expect(
        createScreenshotCommand().uploadAction(createCommandContext(globalOptions, [folderPath])),
      ).rejects.toThrow(new CliError('Current execution finished with errors'));

      expect(screenshotService.upload).toHaveBeenCalledTimes(3);
      expect(errorSpy).toHaveBeenCalledWith(
        `Screenshot '${path.join(folderPath, 'b.png')}': Screenshot was not uploaded. Boom`,
      );
    });

    test('uploads one at a time with --auto-tag, since auto-tag locks the project', async () => {
      await writeImages(['a.png', 'b.png', 'c.png']);
      let inFlight = 0;
      let maxInFlight = 0;
      screenshotService.upload.mockImplementation(async (request) => {
        maxInFlight = Math.max(maxInFlight, ++inFlight);
        await Bun.sleep(1);
        inFlight--;
        return createScreenshot(1, request.name);
      });

      await createScreenshotCommand().uploadAction(
        createCommandContext({ ...globalOptions, autoTag: true }, [folderPath]),
      );

      expect(screenshotService.upload).toHaveBeenCalledTimes(3);
      expect(maxInFlight).toBe(1);
    });
  });
});
