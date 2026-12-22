import { afterEach, beforeEach, describe, expect, mock, spyOn, test } from 'bun:test';
import type { LabelsModel } from '@crowdin/crowdin-api-client';
import type { Command } from 'commander';
import LabelCommand from '@/cli/commands/label/LabelCommand.ts';
import CliError from '@/cli/errors/CliError.ts';
import type { GlobalOptions } from '@/cli/options.ts';
import { createOutput, type Output } from '@/cli/output.ts';
import type { LabelService } from '@/cli/services/LabelService.ts';

describe('LabelCommand', () => {
  let output: Output;
  let labelService: {
    list: ReturnType<typeof mock<LabelService['list']>>;
    add: ReturnType<typeof mock<LabelService['add']>>;
    delete: ReturnType<typeof mock<LabelService['delete']>>;
  };
  const globalOptions: GlobalOptions = {
    verbose: false,
    config: '',
    colors: false,
    progress: false,
    output: 'json',
  };

  const createCommandContext = (options: GlobalOptions, args: string[] = []) => {
    return {
      optsWithGlobals: () => options,
      args,
    } as unknown as Command;
  };

  const createLabel = (overrides: Partial<LabelsModel.Label> = {}): LabelsModel.Label =>
    ({ id: 12, title: 'main', ...overrides }) as LabelsModel.Label;

  const createLabelCommand = () => {
    return new LabelCommand(
      () => output,
      async () => labelService as unknown as LabelService,
    );
  };

  beforeEach(() => {
    output = createOutput(globalOptions);
    labelService = {
      list: mock(async () => [] as LabelsModel.Label[]),
      add: mock(async () => createLabel()),
      delete: mock(async () => {}),
    };

    spyOn(console, 'log').mockImplementation(() => {});
    spyOn(process.stderr, 'write').mockImplementation(() => true);
    spyOn(console, 'table').mockImplementation(() => {});
  });

  afterEach(() => {
    mock.restore();
  });

  test('delegates default action to command help', async () => {
    const labelCommand = createLabelCommand();
    const help = mock(() => {});
    const helpCommand = { help, optsWithGlobals: () => ({}) } as unknown as Command;

    await labelCommand.defaultAction(helpCommand);

    expect(help).toHaveBeenCalledTimes(1);
  });

  test('defines list, add and delete subcommands without command-local output options', () => {
    const labelCommand = createLabelCommand();
    const definition = labelCommand.getDefinition();
    const subcommandNames = definition.subcommands?.map((subcommand) => subcommand.name);

    expect(definition.name).toBe('label');
    expect(subcommandNames).toEqual(['list', 'add', 'delete']);

    for (const subcommand of definition.subcommands ?? []) {
      const optionNames = (subcommand.options ?? []).filter((option) => 'name' in option).map((option) => option.name);

      expect(optionNames).not.toContain('plain');
    }
  });

  test('lists labels', async () => {
    const labelCommand = createLabelCommand();
    labelService.list.mockResolvedValue([createLabel({ id: 1, title: 'one' }), createLabel({ id: 2, title: 'two' })]);

    await labelCommand.listAction(createCommandContext(globalOptions));

    expect(labelService.list).toHaveBeenCalledTimes(1);
    expect(console.log).toHaveBeenCalledWith(
      JSON.stringify(
        [
          { id: 1, title: 'one' },
          { id: 2, title: 'two' },
        ],
        null,
        2,
      ),
    );
  });

  test('prints empty message when no labels found', async () => {
    const labelCommand = createLabelCommand();
    labelService.list.mockResolvedValue([]);
    output = createOutput({ ...globalOptions, output: 'text' });

    await labelCommand.listAction(createCommandContext(globalOptions));

    expect(console.log).toHaveBeenCalledWith(expect.stringContaining('No labels found'));
  });

  test('prints one line per label in text format', async () => {
    output = createOutput({ ...globalOptions, output: 'text' });
    const labelCommand = createLabelCommand();
    labelService.list.mockResolvedValue([createLabel({ id: 1, title: 'one' })]);

    await labelCommand.listAction(createCommandContext({ ...globalOptions, output: 'text' }));

    expect(console.log).toHaveBeenCalledWith(expect.stringContaining('#1 one'));
  });

  test('prints the title alone in plain format', async () => {
    output = createOutput({ ...globalOptions, output: 'plain' });
    const labelCommand = createLabelCommand();
    labelService.list.mockResolvedValue([createLabel({ id: 1, title: 'one' })]);

    await labelCommand.listAction(createCommandContext({ ...globalOptions, output: 'plain' }));

    expect(console.log).toHaveBeenCalledWith('one');
  });

  // The decorated line is printed unless the output is plain and not verbose.
  test('keeps the id in plain format when verbose', async () => {
    output = createOutput({ ...globalOptions, output: 'plain' });
    const labelCommand = createLabelCommand();
    labelService.list.mockResolvedValue([createLabel({ id: 1, title: 'one' })]);

    await labelCommand.listAction(createCommandContext({ ...globalOptions, output: 'plain', verbose: true }));

    expect(console.log).toHaveBeenCalledWith('#1 one');
  });

  test('propagates list errors', async () => {
    const labelCommand = createLabelCommand();
    labelService.list.mockRejectedValue(new CliError('Failed to list labels'));

    await expect(labelCommand.listAction(createCommandContext(globalOptions))).rejects.toThrow(
      new CliError('Failed to list labels'),
    );
  });

  test('adds a new label', async () => {
    const labelCommand = createLabelCommand();
    labelService.list.mockResolvedValue([]);
    const label = createLabel({ id: 12, title: 'main' });
    labelService.add.mockResolvedValue(label);

    await labelCommand.addAction(createCommandContext(globalOptions, ['main']));

    expect(labelService.add).toHaveBeenCalledWith('main');
    expect(console.log).toHaveBeenCalledWith(JSON.stringify(label, null, 2));
  });

  test('skips adding label that already exists', async () => {
    const labelCommand = createLabelCommand();
    labelService.list.mockResolvedValue([createLabel({ id: 12, title: 'main' })]);
    output = createOutput({ ...globalOptions, output: 'text' });

    await labelCommand.addAction(createCommandContext(globalOptions, ['main']));

    expect(labelService.add).not.toHaveBeenCalled();
    expect(process.stderr.write).toHaveBeenCalledWith(
      expect.stringContaining("Label 'main' already exists in the project"),
    );
  });

  test('requires title for add action', async () => {
    const labelCommand = createLabelCommand();

    await expect(labelCommand.addAction(createCommandContext(globalOptions))).rejects.toThrow(
      new CliError('Label title is required'),
    );
    expect(labelService.add).not.toHaveBeenCalled();
  });

  test('propagates add errors', async () => {
    const labelCommand = createLabelCommand();
    labelService.list.mockResolvedValue([]);
    labelService.add.mockRejectedValue(new CliError("Failed to add label 'main'"));

    await expect(labelCommand.addAction(createCommandContext(globalOptions, ['main']))).rejects.toThrow(
      new CliError("Failed to add label 'main'"),
    );
  });

  test('deletes label by title', async () => {
    const labelCommand = createLabelCommand();
    labelService.list.mockResolvedValue([createLabel({ id: 12, title: 'main' })]);
    output = createOutput({ ...globalOptions, output: 'text' });

    await labelCommand.deleteAction(createCommandContext(globalOptions, ['main']));

    expect(labelService.delete).toHaveBeenCalledWith(12);
    expect(console.log).toHaveBeenCalledWith(expect.stringContaining("Label 'main' deleted successfully"));
  });

  test('requires title for delete action', async () => {
    const labelCommand = createLabelCommand();

    await expect(labelCommand.deleteAction(createCommandContext(globalOptions))).rejects.toThrow(
      new CliError('Label title is required'),
    );
    expect(labelService.delete).not.toHaveBeenCalled();
  });

  test('throws not found error when deleting a missing label', async () => {
    const labelCommand = createLabelCommand();
    labelService.list.mockResolvedValue([createLabel({ id: 12, title: 'main' })]);

    await expect(
      labelCommand.deleteAction(createCommandContext(globalOptions, ['not-existing-label'])),
    ).rejects.toThrow(new CliError("Couldn't find label by the specified title"));
    expect(labelService.delete).not.toHaveBeenCalled();
  });

  test('throws not found error when deleting from an empty project', async () => {
    const labelCommand = createLabelCommand();
    labelService.list.mockResolvedValue([]);

    await expect(labelCommand.deleteAction(createCommandContext(globalOptions, ['main']))).rejects.toThrow(
      new CliError("Couldn't find label by the specified title"),
    );
    expect(labelService.delete).not.toHaveBeenCalled();
  });

  test('propagates delete errors', async () => {
    const labelCommand = createLabelCommand();
    labelService.list.mockResolvedValue([createLabel({ id: 12, title: 'main' })]);
    labelService.delete.mockRejectedValue(new CliError('Failed to delete label'));

    await expect(labelCommand.deleteAction(createCommandContext(globalOptions, ['main']))).rejects.toThrow(
      new CliError('Failed to delete label'),
    );
  });
});
