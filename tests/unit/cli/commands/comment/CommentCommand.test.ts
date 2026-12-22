import { afterEach, beforeEach, describe, expect, mock, spyOn, test } from 'bun:test';
import { Client } from '@crowdin/crowdin-api-client';
import type { Command } from 'commander';
import CommentCommand from '@/cli/commands/comment/CommentCommand.ts';
import CliError from '@/cli/errors/CliError.ts';
import type { GlobalOptions } from '@/cli/options.ts';
import { createOutput, type Output } from '@/cli/output.ts';
import { CommentService } from '@/cli/services/CommentService.ts';
import type { ProjectConfig } from '@/lib/config.ts';

const config: ProjectConfig = {
  projectId: 123,
  apiToken: 'a'.repeat(80),
  basePath: '.',
  baseUrl: 'https://api.crowdin.com',
  preserveHierarchy: true,
  ignoreHiddenFiles: true,
  files: [],
};

describe('CommentCommand', () => {
  let apiClient: Client;
  let output: Output;
  let commentService: CommentService;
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
      help: mock(() => {}),
    } as unknown as Command;
  };

  beforeEach(() => {
    apiClient = new Client({ token: config.apiToken ?? '' });
    output = createOutput(globalOptions);
    commentService = new CommentService(apiClient, config.projectId);

    spyOn(console, 'log').mockImplementation(() => {});
    spyOn(console, 'table').mockImplementation(() => {});
  });

  afterEach(() => {
    mock.restore();
  });

  const createCommentCommand = () => {
    return new CommentCommand(
      () => output,
      async () => commentService,
    );
  };

  describe('defaultAction', () => {
    test('calls command help', async () => {
      const cmd = createCommentCommand();
      const helpContext = createCommandContext(globalOptions);

      await cmd.defaultAction(helpContext);

      expect(helpContext.help).toHaveBeenCalledTimes(1);
    });
  });

  describe('addAction', () => {
    test('adds a comment and outputs it', async () => {
      const cmd = createCommentCommand();
      // biome-ignore format: one argument per line
      const commandContext = createCommandContext(
        { ...globalOptions, stringId: 42, language: 'uk', type: 'comment' },
        ['Hello world'],
      );

      spyOn(commentService, 'add').mockResolvedValue({
        id: 99,
        text: 'Hello world',
      } as never);

      await cmd.addAction(commandContext);

      expect(commentService.add).toHaveBeenCalledWith({
        text: 'Hello world',
        stringId: 42,
        targetLanguageId: 'uk',
        type: 'comment',
      });
      expect(console.log).toHaveBeenCalledWith(JSON.stringify({ id: 99, text: 'Hello world' }, null, 2));
    });

    test('adds an issue comment with issue-type', async () => {
      const cmd = createCommentCommand();
      const commandContext = createCommandContext(
        {
          ...globalOptions,
          stringId: 10,
          language: 'fr',
          type: 'issue',
          issueType: 'general_question',
        },
        ['Something is wrong'],
      );

      spyOn(commentService, 'add').mockResolvedValue({
        id: 7,
        text: 'Something is wrong',
      } as never);

      await cmd.addAction(commandContext);

      expect(commentService.add).toHaveBeenCalledWith({
        text: 'Something is wrong',
        stringId: 10,
        targetLanguageId: 'fr',
        type: 'issue',
        issueType: 'general_question',
      });
    });

    test('defaults type to comment when not provided', async () => {
      const cmd = createCommentCommand();
      const commandContext = createCommandContext({ ...globalOptions, stringId: 5, language: 'de' }, ['Nice string']);

      spyOn(commentService, 'add').mockResolvedValue({ id: 1, text: 'Nice string' } as never);

      await cmd.addAction(commandContext);

      expect(commentService.add).toHaveBeenCalledWith(expect.objectContaining({ type: 'comment' }));
    });

    test('throws when text is missing', async () => {
      const cmd = createCommentCommand();
      const commandContext = createCommandContext({ ...globalOptions, stringId: 1, language: 'en' }, []);

      await expect(cmd.addAction(commandContext)).rejects.toThrow(new CliError('String comment text is required'));
    });

    test('throws when --string-id is missing', async () => {
      const cmd = createCommentCommand();
      const commandContext = createCommandContext({ ...globalOptions, language: 'en' }, ['text']);

      await expect(cmd.addAction(commandContext)).rejects.toThrow(new CliError("The '--string-id' option is required"));
    });

    test('adds a comment without --language', async () => {
      const cmd = createCommentCommand();
      const commandContext = createCommandContext({ ...globalOptions, stringId: 42, type: 'comment' }, ['No lang']);
      const addSpy = spyOn(commentService, 'add').mockResolvedValue({ id: 11, text: 'No lang' } as never);

      await cmd.addAction(commandContext);

      expect(addSpy).toHaveBeenCalledWith({
        text: 'No lang',
        stringId: 42,
        type: 'comment',
      });
      expect(addSpy.mock.calls[0]?.[0]).not.toHaveProperty('targetLanguageId');
    });

    test('throws when --language is missing for --type=issue', async () => {
      const cmd = createCommentCommand();
      const commandContext = createCommandContext({ ...globalOptions, stringId: 1, type: 'issue' }, ['text']);

      await expect(cmd.addAction(commandContext)).rejects.toThrow(
        new CliError("The '--language' option is required when --type=issue"),
      );
    });

    test('throws when issue-type is provided for comment type', async () => {
      const cmd = createCommentCommand();
      const commandContext = createCommandContext(
        {
          ...globalOptions,
          stringId: 1,
          language: 'en',
          type: 'comment',
          issueType: 'general_question',
        },
        ['text'],
      );

      await expect(cmd.addAction(commandContext)).rejects.toThrow(
        new CliError('Comment should not have the --issue-type parameter. It can only be used if --type=issue'),
      );
    });

    test('propagates service errors', async () => {
      const cmd = createCommentCommand();
      const commandContext = createCommandContext({ ...globalOptions, stringId: 1, language: 'en' }, ['text']);

      spyOn(commentService, 'add').mockRejectedValue(new CliError('Comment was not added'));

      await expect(cmd.addAction(commandContext)).rejects.toThrow(new CliError('Comment was not added'));
    });

    test('omits targetLanguageId from service payload when --language is not provided', async () => {
      const cmd = createCommentCommand();
      const commandContext = createCommandContext({ ...globalOptions, stringId: 8 }, ['no-lang']);

      const addSpy = spyOn(apiClient.stringCommentsApi, 'addStringComment').mockResolvedValue({
        data: { id: 1, text: 'no-lang' },
      } as never);

      await cmd.addAction(commandContext);

      const payload = addSpy.mock.calls[0]?.[1];
      expect(payload).not.toHaveProperty('targetLanguageId');
    });
  });

  describe('listAction', () => {
    test('prints one line per comment in text format', async () => {
      const textOutput = createOutput({ ...globalOptions, output: 'text' });
      const cmd = new CommentCommand(
        () => textOutput,
        async () => commentService,
      );

      spyOn(commentService, 'list').mockResolvedValue([
        { id: 1, text: 'First comment' },
        { id: 2, text: 'Second comment' },
      ] as never);

      await cmd.listAction(createCommandContext({ ...globalOptions, output: 'text' }));

      expect(console.log).toHaveBeenCalledWith(expect.stringContaining('#1 First comment'));
      expect(console.log).toHaveBeenCalledWith(expect.stringContaining('#2 Second comment'));
    });

    // Line rendering itself is covered in views.test.ts; this only pins that --verbose picks the verbose view.
    test('switches to the verbose view with --verbose', async () => {
      const textOutput = createOutput({ ...globalOptions, output: 'text' });
      const cmd = new CommentCommand(
        () => textOutput,
        async () => commentService,
      );

      spyOn(commentService, 'list').mockResolvedValue([
        {
          id: 5,
          text: 'Issue text',
          languageId: 'fr',
          issueType: 'translation_mistake',
          issueStatus: 'unresolved',
        },
      ] as never);

      await cmd.listAction(createCommandContext({ ...globalOptions, output: 'text', verbose: true }));

      expect(console.log).toHaveBeenCalledWith(
        expect.stringContaining('#5 Issue text fr translation_mistake unresolved'),
      );
    });

    test('serializes the comments themselves in structured formats', async () => {
      const cmd = createCommentCommand();
      const commandContext = createCommandContext(globalOptions);
      const comments = [{ id: 3, text: 'line one\nline two' }];

      spyOn(commentService, 'list').mockResolvedValue(comments as never);

      await cmd.listAction(commandContext);

      // The line-break collapsing is display-only, so json keeps the text as the API returned it.
      expect(console.log).toHaveBeenCalledWith(JSON.stringify(comments, null, 2));
    });

    test('prints an empty array in structured formats when no comments are found', async () => {
      const cmd = createCommentCommand();

      spyOn(commentService, 'list').mockResolvedValue([]);

      await cmd.listAction(createCommandContext(globalOptions));

      expect(console.log).toHaveBeenCalledWith('[]');
    });

    test('outputs success message when no comments found', async () => {
      const textOutput = createOutput({ ...globalOptions, output: 'text' });
      const cmd = new CommentCommand(
        () => textOutput,
        async () => commentService,
      );
      const commandContext = createCommandContext({ ...globalOptions, output: 'text' });
      const infoSpy = spyOn(textOutput, 'info');

      spyOn(commentService, 'list').mockResolvedValue([]);

      await cmd.listAction(commandContext);

      expect(infoSpy).toHaveBeenCalledWith('No comments found');
    });

    test('passes filters to service', async () => {
      const cmd = createCommentCommand();
      const commandContext = createCommandContext({
        ...globalOptions,
        stringId: 77,
        type: 'issue',
        issueType: 'source_mistake',
        status: 'unresolved',
      });
      const listSpy = spyOn(commentService, 'list').mockResolvedValue([]);

      await cmd.listAction(commandContext);

      expect(listSpy).toHaveBeenCalledWith({
        stringId: 77,
        type: 'issue',
        issueType: 'source_mistake',
        status: 'unresolved',
      });
    });

    test('defaults type to issue when status is set but type is not', async () => {
      const cmd = createCommentCommand();
      const commandContext = createCommandContext({
        ...globalOptions,
        status: 'resolved',
      });
      const listSpy = spyOn(commentService, 'list').mockResolvedValue([]);

      await cmd.listAction(commandContext);

      expect(listSpy).toHaveBeenCalledWith(expect.objectContaining({ type: 'issue', status: 'resolved' }));
    });

    test('defaults type to issue when issue-type is set but type is not', async () => {
      const cmd = createCommentCommand();
      const commandContext = createCommandContext({
        ...globalOptions,
        issueType: 'translation_mistake',
      });
      const listSpy = spyOn(commentService, 'list').mockResolvedValue([]);

      await cmd.listAction(commandContext);

      expect(listSpy).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'issue', issueType: 'translation_mistake' }),
      );
    });

    test('does not override type when both issue-type and type are set', async () => {
      const cmd = createCommentCommand();
      const commandContext = createCommandContext({
        ...globalOptions,
        type: 'comment',
        issueType: 'translation_mistake',
      });
      const listSpy = spyOn(commentService, 'list').mockResolvedValue([]);

      await cmd.listAction(commandContext);

      expect(listSpy).toHaveBeenCalledWith(expect.objectContaining({ type: 'comment' }));
    });

    test('does not override type when both status and type are set', async () => {
      const cmd = createCommentCommand();
      const commandContext = createCommandContext({
        ...globalOptions,
        type: 'comment',
        status: 'resolved',
      });
      const listSpy = spyOn(commentService, 'list').mockResolvedValue([]);

      await cmd.listAction(commandContext);

      expect(listSpy).toHaveBeenCalledWith(expect.objectContaining({ type: 'comment', status: 'resolved' }));
    });
  });

  describe('resolveAction', () => {
    test('resolves comment and outputs success message', async () => {
      const textOutput = createOutput({ ...globalOptions, output: 'text' });
      const cmd = new CommentCommand(
        () => textOutput,
        async () => commentService,
      );
      const commandContext = createCommandContext(globalOptions, ['42']);
      const successSpy = spyOn(textOutput, 'success');

      spyOn(commentService, 'resolve').mockResolvedValue({ id: 42, text: 'the issue' } as never);

      await cmd.resolveAction(commandContext);

      expect(commentService.resolve).toHaveBeenCalledWith(42);
      expect(successSpy).toHaveBeenCalledWith('A string issue #42 has been successfully resolved');
    });

    // The sentence is text-only, so the machine formats had nothing to show for a resolved issue.
    test('echoes the resolved comment in a machine format', async () => {
      const cmd = createCommentCommand();
      const commandContext = createCommandContext(globalOptions, ['42']);
      const item = spyOn(output, 'item');

      spyOn(commentService, 'resolve').mockResolvedValue({ id: 42, text: 'the issue' } as never);

      await cmd.resolveAction(commandContext);

      expect(item).toHaveBeenCalledWith({ id: 42, text: 'the issue' }, expect.anything(), { mark: false });
    });

    test('throws when id argument is missing', async () => {
      const cmd = createCommentCommand();
      const commandContext = createCommandContext(globalOptions, []);

      await expect(cmd.resolveAction(commandContext)).rejects.toThrow(new CliError('Comment id can not be empty'));
    });

    test('throws when id is not a number', async () => {
      const cmd = createCommentCommand();
      const commandContext = createCommandContext(globalOptions, ['abc']);

      await expect(cmd.resolveAction(commandContext)).rejects.toThrow(new CliError('Comment id must be numeric'));
    });

    test('propagates service errors', async () => {
      const cmd = createCommentCommand();
      const commandContext = createCommandContext(globalOptions, ['99']);

      spyOn(commentService, 'resolve').mockRejectedValue(new CliError('Comment #99 was not resolved'));

      await expect(cmd.resolveAction(commandContext)).rejects.toThrow(new CliError('Comment #99 was not resolved'));
    });
  });
});
