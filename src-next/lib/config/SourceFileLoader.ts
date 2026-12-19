import { Glob } from 'bun';
import type { Config } from '../config.ts';
import { toPosixPath } from '../utils/path.ts';
import IgnoreMatcher, { type IgnoreLanguageContext } from './IgnoreMatcher.ts';

export default class SourceFileLoader {
  private config: Config;

  constructor(config: Config) {
    this.config = config;
  }

  getFilePaths(languageContext: Omit<IgnoreLanguageContext, 'fileLanguageMapping'>): string[] {
    const filePaths = [];

    for (const patterns of this.config.files) {
      filePaths.push(
        // biome-ignore format: one argument per line
        ...this.getFilePathsForPattern(
          patterns.source,
          patterns.ignore,
          {
            ...languageContext,
            fileLanguageMapping: patterns.languages_mapping,
          },
        ),
      );
    }

    return filePaths;
  }

  getFilePathsForPattern(
    pattern: string,
    ignore: string[] | undefined,
    languageContext: IgnoreLanguageContext,
  ): string[] {
    return this.scanPattern(pattern, ignore, languageContext).filePaths;
  }

  scanPattern(
    pattern: string,
    ignore: string[] | undefined,
    languageContext: IgnoreLanguageContext,
  ): { filePaths: string[]; ignoredFilePaths: string[] } {
    let sourcePattern = pattern;

    if (sourcePattern.startsWith('/')) {
      sourcePattern = sourcePattern.slice(1);
    }

    const glob = new Glob(sourcePattern);
    // Hidden files (and files under hidden directories) are scanned only when the setting is off.
    const files = Array.from(
      glob.scanSync({
        cwd: this.config.basePath,
        onlyFiles: true,
        dot: !this.config.ignoreHiddenFiles,
      }),
    ).map(toPosixPath);

    const isIgnored = new IgnoreMatcher(ignore, languageContext).forLocalFiles(files);

    const filePaths: string[] = [];
    const ignoredFilePaths: string[] = [];

    for (const filePath of files.sort()) {
      (isIgnored(filePath) ? ignoredFilePaths : filePaths).push(filePath);
    }

    return { filePaths, ignoredFilePaths };
  }
}
