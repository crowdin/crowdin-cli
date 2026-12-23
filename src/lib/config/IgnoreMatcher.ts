import path from 'node:path';
import type { LanguagesModel, ProjectsGroupsModel } from '@crowdin/crowdin-api-client';
import { Glob } from 'bun';
import { expandIgnorePatterns } from '../export/languagePlaceholders.ts';
import { fileExtension, fileName, filePatterns, originalFileName, originalPath } from '../export/patterns.ts';
import { localPathFromDest } from '../upload/fileOptions.ts';
import { stripLeadingSlashes, toPosixPath } from '../utils/path.ts';
import { matchesSourcePattern } from './projectFileMatch.ts';

export interface IgnoreLanguageContext {
  languages: LanguagesModel.Language[];
  serverLanguageMapping?: ProjectsGroupsModel.LanguageMapping;
  fileLanguageMapping?: Record<string, Record<string, string>>;
}

/**
 * The only place a config group's `ignore` patterns are evaluated. A file ignored locally must also
 * be ignored in the project, or `--delete-obsolete` deletes it.
 */
export default class IgnoreMatcher {
  private readonly patterns: string[];

  constructor(ignore: string[] | undefined, context: IgnoreLanguageContext) {
    this.patterns = expandIgnorePatterns(
      ignore ?? [],
      context.languages,
      context.serverLanguageMapping,
      context.fileLanguageMapping,
    );
  }

  /** `files` are all the scanned sources: file placeholders resolve to the names found among them. */
  forLocalFiles(files: string[]): (filePath: string) => boolean {
    const globs = this.resolveFilePlaceholders(files).flatMap((pattern) => this.toGlobs(pattern));
    return (filePath) => globs.some((glob) => glob.match(filePath));
  }

  /**
   * With `preserveHierarchy` off, project paths may lack leading directories, so the trailing part
   * of a pattern is enough. In a group with `dest`, the local path is rebuilt and matched as well,
   * when it can be.
   */
  forProjectFiles(
    { source, dest }: { source: string; dest?: string },
    preserveHierarchy: boolean,
  ): (filePath: string) => boolean {
    const globs = this.patterns
      .map((pattern) => this.wildcardFilePlaceholders(pattern))
      .flatMap((pattern) => (preserveHierarchy ? [pattern] : this.trailingParts(pattern)))
      .flatMap((pattern) => this.toGlobs(pattern));

    // matchesSourcePattern reads a few patterns more broadly (braces as literals, `**` inside a
    // segment). Ignoring too much is safer here than deleting an ignored file.
    const matches = (filePath: string) =>
      globs.some((glob) => glob.match(filePath)) ||
      this.patterns.some((pattern) => matchesSourcePattern(filePath, pattern, preserveHierarchy));

    return (filePath) => {
      const projectPath = stripLeadingSlashes(toPosixPath(filePath));
      const localPath = dest === undefined ? undefined : localPathFromDest(source, dest, projectPath);

      return matches(projectPath) || (localPath !== undefined && matches(localPath));
    };
  }

  private toGlobs(rawPattern: string): Glob[] {
    const pattern = stripLeadingSlashes(toPosixPath(rawPattern));
    const globs = [pattern];

    if (pattern.includes('**')) {
      globs.push(pattern.replace('**/', ''));
    }

    // Without wildcards it may name a folder. Not checked on disk: the folder may be gone locally
    // while its files are still in the project.
    if (!/[*?[{]/.test(pattern)) {
      globs.push(`${pattern}/**`);
    }

    return globs.map((glob) => new Glob(glob));
  }

  private resolveFilePlaceholders(files: string[]): string[] {
    const resolved = new Set<string>();

    for (const pattern of this.patterns) {
      if (!filePatterns.some((placeholder) => pattern.includes(placeholder))) {
        resolved.add(pattern);
        continue;
      }

      for (const file of files) {
        const parsed = path.posix.parse(file);
        resolved.add(
          pattern
            .replaceAll(originalFileName, () => parsed.base)
            .replaceAll(fileName, () => parsed.name)
            .replaceAll(fileExtension, () => parsed.ext.slice(1))
            .replaceAll(originalPath, () => parsed.dir),
        );
      }
    }

    return [...resolved];
  }

  private wildcardFilePlaceholders(pattern: string): string {
    return pattern
      .replaceAll(originalFileName, '*')
      .replaceAll(fileName, '*')
      .replaceAll(fileExtension, '*')
      .replaceAll(originalPath, '**');
  }

  /** `a/b/c` gives `a/b/c`, `b/c` and `c`. A slash inside braces does not separate segments. */
  private trailingParts(pattern: string): string[] {
    const segments = stripLeadingSlashes(toPosixPath(pattern)).split(/\/(?![^{]*})/);
    return segments.map((_, index) => segments.slice(index).join('/'));
  }
}
