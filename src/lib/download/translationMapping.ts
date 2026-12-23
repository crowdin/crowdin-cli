import type { LanguagesModel, ProjectsGroupsModel } from '@crowdin/crowdin-api-client';
import type { Config } from '../config.ts';
import IgnoreMatcher from '../config/IgnoreMatcher.ts';
import { matchesSourcePattern } from '../config/projectFileMatch.ts';
import SourceFileLoader from '../config/SourceFileLoader.ts';
import { resolveTranslationPath } from '../config/translationPathResolver.ts';
import { localPathFromDest, prepareDest } from '../upload/fileOptions.ts';
import { stripLeadingSlashes, toPosixPath } from '../utils/path.ts';

export interface TranslationMapping {
  /** archive-relative path (posix, no leading slash) -> desired local path (relative to basePath). */
  byArchivePath: Map<string, string>;
}

export interface TranslationMappingOptions {
  /** Include server source files (not just local disk files) in the mapping (the `--all` flag). */
  useServerSources?: boolean;
  /** Project source paths from the server, used when `useServerSources` is set. */
  serverSourcePaths?: string[];
  /** Restrict the mapping to this subset of config file groups (one build per export-option combo). */
  files?: Config['files'];
  /**
   * Server-side excluded target languages per source path (basePath-relative posix key, no leading
   * slash). A language listed for a source is skipped for that source. Only the dry-run listing
   * applies this; the real download does not filter excluded languages.
   */
  excludedTargetLanguagesByPath?: Map<string, string[]>;
}

/**
 * Builds the archive-to-local path mapping for `download translations`. For each config group, over
 * every source file and resolved language, it pairs the server export path (the path inside the
 * downloaded archive) with the desired local destination (which applies per-file
 * `languages_mapping` and `translation_replace`). With `useServerSources`, server-only project files
 * matching a group are added so files present on the server but absent locally are still
 * downloaded.
 */
export function buildTranslationMapping(
  config: Config,
  languages: LanguagesModel.Language[],
  serverLanguageMapping: ProjectsGroupsModel.LanguageMapping | undefined,
  options?: TranslationMappingOptions,
): TranslationMapping {
  const sourceFileLoader = new SourceFileLoader(config);
  const byArchivePath = new Map<string, string>();
  const serverSourcePaths = (options?.serverSourcePaths ?? []).map((p) => stripLeadingSlashes(toPosixPath(p)));
  const fileGroups = options?.files ?? config.files;

  for (const patterns of fileGroups) {
    const languageContext = { languages, serverLanguageMapping, fileLanguageMapping: patterns.languages_mapping };
    const localSourcePaths = sourceFileLoader.getFilePathsForPattern(patterns.source, patterns.ignore, languageContext);
    const sources = localSourcePaths.map((sourcePath) => ({
      sourcePath,
      projectPath: patterns.dest ? prepareDest(patterns.dest, sourcePath) : sourcePath,
    }));

    if (options?.useServerSources) {
      const localSet = new Set(localSourcePaths.map((p) => toPosixPath(p)));
      // Server files sit at their `dest` path, so match by that when set.
      const searchPattern = patterns.dest ?? patterns.source;
      const isIgnored = new IgnoreMatcher(patterns.ignore, languageContext).forProjectFiles(
        patterns,
        config.preserveHierarchy,
      );

      for (const serverPath of serverSourcePaths) {
        if (!matchesSourcePattern(serverPath, searchPattern, config.preserveHierarchy)) {
          continue;
        }

        // Paths below are resolved from the local source path, which `dest` moved away from.
        const sourcePath = patterns.dest
          ? (localPathFromDest(patterns.source, patterns.dest, serverPath) ?? serverPath)
          : serverPath;

        // Local sources already drop ignored files via SourceFileLoader; apply the same to server-only ones.
        if (localSet.has(sourcePath) || isIgnored(serverPath)) {
          continue;
        }

        sources.push({ sourcePath, projectPath: serverPath });
      }
    }

    for (const { sourcePath, projectPath } of sources) {
      const excludedLanguages = options?.excludedTargetLanguagesByPath?.get(
        stripLeadingSlashes(toPosixPath(projectPath)),
      );

      for (const language of languages) {
        if (excludedLanguages?.includes(language.id)) {
          continue;
        }

        const localPath = stripLeadingSlashes(
          resolveTranslationPath(patterns, sourcePath, language, serverLanguageMapping),
        );
        const archivePath = stripLeadingSlashes(
          resolveTranslationPath(patterns, sourcePath, language, serverLanguageMapping, {
            serverOnly: true,
            dest: patterns.dest,
            preserveHierarchy: config.preserveHierarchy,
          }),
        );

        byArchivePath.set(toPosixPath(archivePath), toPosixPath(localPath));
      }
    }
  }

  return { byArchivePath };
}
