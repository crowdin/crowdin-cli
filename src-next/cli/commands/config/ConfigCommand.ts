import type { Command } from 'commander';
import { printFileTree } from '@/cli/commands/common/fileTree.ts';
import { filesConfigGroup, tree as treeOption } from '@/cli/commands/common/options.ts';
import { pathView } from '@/cli/commands/common/views.ts';
import type { GetConfig, GetLanguageService, GetOutput, GetProjectService } from '@/cli/di/services.ts';
import ForbiddenError from '@/cli/errors/ForbiddenError.ts';
import NotFoundError from '@/cli/errors/NotFoundError.ts';
import ValidationError from '@/cli/errors/ValidationError.ts';
import { isMachineFormat, isStructuredFormat } from '@/cli/output/format.ts';
import type { CommandDef } from '@/cli/types.ts';
import FileNotFoundError from '@/lib/common/errors/FileNotFoundError.ts';
import InvalidConfigurationError from '@/lib/config/errors/InvalidConfigurationError.ts';
import SourceFileLoader from '@/lib/config/SourceFileLoader.ts';
import { resolveTranslationPath } from '@/lib/config/translationPathResolver.ts';
import { assertFilesConfigured, type Config } from '@/lib/config.ts';
import { hasManagerAccess } from '@/lib/project/access.ts';
import { getCommonPath, stripLeadingSlashes } from '@/lib/utils/path.ts';

export default class ConfigCommand {
  constructor(
    private getConfig: GetConfig,
    private getOutput: GetOutput,
    private getProjectService: GetProjectService,
    private getLanguageService: GetLanguageService,
  ) {}

  getDefinition(): CommandDef {
    return {
      name: 'config',
      description: 'List files matching wild-card patterns, validate configuration',
      subcommands: [
        {
          name: 'sources',
          description: 'List source files that match the wild-card patterns',
          options: [treeOption, filesConfigGroup],
          action: this.listSourcesAction,
        },
        {
          name: 'translations',
          description: 'List translation files that match the wild-card patterns',
          options: [treeOption, filesConfigGroup],
          action: this.listTranslationsAction,
        },
        {
          name: 'lint',
          description: 'Analyze your configuration file for possible errors',
          options: [filesConfigGroup],
          action: this.lintAction,
        },
      ],
      action: this.defaultAction,
    };
  }

  defaultAction = async (command: Command) => {
    command.help();
  };

  listSourcesAction = async (command: Command) => {
    const config = await this.getConfig(command);
    const output = this.getOutput(command);
    const projectService = await this.getProjectService(command);

    assertFilesConfigured(config);

    const project = await projectService.loadProject();
    const localFilePaths = new SourceFileLoader(config).getFilePaths({
      languages: project.targetLanguages,
      serverLanguageMapping: hasManagerAccess(project) ? project.languageMapping : undefined,
    });

    // With preserve_hierarchy off, the files' common parent directory is stripped so the listing
    // shows paths relative to it; with it on, the full hierarchy is kept.
    const prefix = config.preserveHierarchy ? '' : getCommonPath(localFilePaths);
    const displayedPaths = localFilePaths
      .map((localFilePath) => (localFilePath.startsWith(prefix) ? localFilePath.slice(prefix.length) : localFilePath))
      .sort();

    // Tree is an interactive-only rendering; a machine --output (json/toon/plain) is a parseable
    // contract and wins, falling through to output.list so the format stays intact.
    const { tree, output: outputFormat } = command.optsWithGlobals();

    if (tree && !isMachineFormat(outputFormat)) {
      printFileTree(displayedPaths, output);
      return;
    }

    output.list(displayedPaths, pathView, { empty: 'No source files found' });
  };

  listTranslationsAction = async (command: Command) => {
    const options = command.optsWithGlobals();
    const config = await this.getConfig(command);
    const output = this.getOutput(command);
    const projectService = await this.getProjectService(command);

    assertFilesConfigured(config);

    const project = await projectService.loadProject();

    // Only managers/developers get a ProjectSettings response, so its presence is the access probe.
    if (!('translateDuplicates' in project)) {
      const message = 'You must have manager or developer role in the project to perform this action';

      // A machine format owes the caller a result document, and a warning followed by exit 0 reads
      // as 'no translations' instead of 'you may not ask', so throw to carry the reason in the exit
      // code. plain prints its own record; json/toon get the handler's.
      if (isMachineFormat(options.output)) {
        if (!isStructuredFormat(options.output)) {
          output.error(message);
        }

        throw new ForbiddenError(message, true);
      }

      output.warning(message);
      return;
    }

    const serverLanguageMapping = project.languageMapping;
    const languages = [...project.targetLanguages];

    if (project.inContext && project.inContextPseudoLanguage) {
      languages.push(project.inContextPseudoLanguage);
    }

    const sourceFileLoader = new SourceFileLoader(config);
    const translationFilePaths = new Set<string>();

    // Each group resolves its own sources against its own `translation`, then the results are
    // de-duplicated. Iterating the deduped union of sources instead would collapse a file matched by
    // two groups into whichever group came first.
    for (const patterns of config.files) {
      // biome-ignore format: manual formatting looks better
      const sourceFilePaths = sourceFileLoader.getFilePathsForPattern(
        patterns.source,
        patterns.ignore,
        {
          languages,
          serverLanguageMapping,
          fileLanguageMapping: patterns.languages_mapping,
        },
      );

      for (const sourceFilePath of sourceFilePaths) {
        for (const targetLanguage of languages) {
          // The resolved path only has a leading slash when the configured pattern does.
          translationFilePaths.add(
            stripLeadingSlashes(
              resolveTranslationPath(patterns, sourceFilePath, targetLanguage, serverLanguageMapping),
            ),
          );
        }
      }
    }

    const displayedPaths = [...translationFilePaths].sort();

    // Same gate as the sources listing above: a machine format outranks --tree.
    if (options.tree && !isMachineFormat(options.output)) {
      printFileTree(displayedPaths, output);
      return;
    }

    output.list(displayedPaths, pathView, { empty: 'No translation files found' });
  };

  lintAction = async (command: Command) => {
    const output = this.getOutput(command);

    try {
      // Full resolution pipeline (config file + env vars + token/identity/CLI), same as every
      // other command. getConfig already resolves base_path relative to the config file's dir,
      // so on-disk source checks are accurate.
      const config = await this.getConfig(command);

      assertFilesConfigured(config);

      this.checkSourceFilesExist(config);
      await this.validateLanguagesMapping(config, command);

      output.success('Your configuration file looks good');
    } catch (error) {
      const message = this.getLintErrorMessage(error);

      // As in the manager-access guard above: json/toon get the handler's record instead.
      if (!isStructuredFormat(command.optsWithGlobals().output)) {
        output.error(message);
      }

      // A missing config file is NotFound (102); invalid content is Validation (2).
      if (error instanceof FileNotFoundError) {
        throw new NotFoundError(message, true);
      }

      throw new ValidationError(message, true);
    }
  };

  // Lint-only check: every `source` pattern must match at least one file on disk.
  private checkSourceFilesExist(config: Config): void {
    const loader = new SourceFileLoader(config);

    for (const file of config.files) {
      // Lint does not load the project, so ignore patterns with a language placeholder match nothing.
      if (loader.getFilePathsForPattern(file.source, file.ignore, { languages: [] }).length === 0) {
        throw new Error(
          `No source files found for '${file.source}' pattern. Verify the path exists and matches files in your project`,
        );
      }
    }
  }

  // Lint-only check: every `languages_mapping` source-language key must be a real Crowdin language id.
  private async validateLanguagesMapping(config: Config, command: Command): Promise<void> {
    const filesWithMapping = config.files.filter((file) => file.languages_mapping);
    if (filesWithMapping.length === 0) {
      return;
    }

    const languageService = await this.getLanguageService(command);
    const supportedLanguages = await languageService.listSupportedLanguages();
    const supportedCodes = new Set(supportedLanguages.map((language) => language.id.toLowerCase()));

    const hasInvalidCode = filesWithMapping.some((file) =>
      Object.values(file.languages_mapping ?? {}).some((mapping) =>
        Object.keys(mapping).some((languageCode) => !supportedCodes.has(languageCode.toLowerCase())),
      ),
    );

    if (hasInvalidCode) {
      throw new Error(
        'The mapping format is the following: crowdin_language_code: code_you_use. ' +
          'Check the full list of Crowdin language codes that can be used for mapping: ' +
          'https://developer.crowdin.com/language-codes.',
      );
    }
  }

  // Config-load errors already carry their own "Configuration (file) is invalid" title.
  private getLintErrorMessage(error: unknown): string {
    if (error instanceof InvalidConfigurationError) {
      return error.message;
    }

    return error instanceof Error ? `Configuration file is invalid. ${error.message}` : 'Configuration file is invalid';
  }
}
