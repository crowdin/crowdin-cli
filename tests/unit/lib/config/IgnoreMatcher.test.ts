import { describe, expect, test } from 'bun:test';
import type { LanguagesModel, ProjectsGroupsModel } from '@crowdin/crowdin-api-client';
import IgnoreMatcher from '@/lib/config/IgnoreMatcher.ts';

const FILES = [
  'src/a1.json',
  'src/app.json',
  'src/app-uk.json',
  'src/nested/vendor/y.json',
  'src/uk/app.json',
  'src/vendor/.hidden.json',
  'src/vendor/deep/x.json',
  'src/vendor/lib.json',
  'src/vendor2/lib.json',
];
const VENDOR = ['src/vendor/.hidden.json', 'src/vendor/deep/x.json', 'src/vendor/lib.json'];

const languages = [
  { id: 'uk', twoLettersCode: 'uk' },
  { id: 'de', twoLettersCode: 'de' },
] as LanguagesModel.Language[];

const cases: [pattern: string, ignored: string[]][] = [
  ['/src/app.json', ['src/app.json']],
  ['app.json', []],
  ['/src/vendor', VENDOR],
  ['src/vendor', VENDOR],
  ['/src/vendor/**', VENDOR],
  ['/src/vendor/**/*', VENDOR],
  ['/src/vendor/*', ['src/vendor/.hidden.json', 'src/vendor/lib.json']],
  ['/**/vendor/**', [...VENDOR, 'src/nested/vendor/y.json']],
  ['/**/lib.json', ['src/vendor/lib.json', 'src/vendor2/lib.json']],
  ['/src/app*.json', ['src/app.json', 'src/app-uk.json']],
  ['/src/a?.json', ['src/a1.json']],
  ['/src/a[0-9].json', ['src/a1.json']],
  ['/src/vendor/[!l]*.json', ['src/vendor/.hidden.json']],
  ['/src/{a1,app}.json', ['src/a1.json', 'src/app.json']],
  ['/src/{a1,vendor/lib}.json', ['src/a1.json', 'src/vendor/lib.json']],
  ['/src/%two_letters_code%', ['src/uk/app.json']],
  ['/src/%two_letters_code%/**', ['src/uk/app.json']],
  ['/**/%file_name%-%two_letters_code%.%file_extension%', ['src/app-uk.json']],
  ['/src/vendor/%original_file_name%', ['src/vendor/.hidden.json', 'src/vendor/lib.json']],
  ['%original_path%/lib.json', ['src/vendor/lib.json', 'src/vendor2/lib.json']],
];

describe('IgnoreMatcher', () => {
  describe.each(cases)('%s', (pattern, ignored) => {
    const matcher = new IgnoreMatcher([pattern], { languages });

    test('ignores the same local and project files', () => {
      expect(FILES.filter(matcher.forLocalFiles(FILES)).sort()).toEqual([...ignored].sort());
      expect(FILES.filter(matcher.forProjectFiles(true)).sort()).toEqual([...ignored].sort());
    });

    test('ignores at least the same project files when preserve_hierarchy is off', () => {
      const isIgnored = matcher.forProjectFiles(false);

      expect(ignored.filter((file) => !isIgnored(file))).toEqual([]);
      // The upload strips the common `src/` directory from the project paths.
      expect(ignored.filter((file) => !isIgnored(file.replace('src/', '')))).toEqual([]);
    });
  });

  test('a folder pattern ignores only that folder when preserve_hierarchy is off', () => {
    const isIgnored = new IgnoreMatcher(['/src/vendor'], { languages }).forProjectFiles(false);
    expect(['app.json', 'vendor/lib.json', 'vendor2/lib.json'].filter(isIgnored)).toEqual(['vendor/lib.json']);
  });

  test('accepts project paths with a leading slash', () => {
    expect(new IgnoreMatcher(['/src/vendor'], { languages }).forProjectFiles(true)('/src/vendor/lib.json')).toBe(true);
  });

  test('applies server and file language mappings', () => {
    const matcher = new IgnoreMatcher(['/src/%two_letters_code%/**'], {
      languages,
      serverLanguageMapping: { de: { two_letters_code: 'dex' } } as unknown as ProjectsGroupsModel.LanguageMapping,
      fileLanguageMapping: { two_letters_code: { uk: 'ukx' } },
    });
    const files = ['src/uk/a.json', 'src/ukx/a.json', 'src/de/a.json', 'src/dex/a.json'];

    for (const isIgnored of [matcher.forLocalFiles(files), matcher.forProjectFiles(true)]) {
      expect(files.filter(isIgnored)).toEqual(['src/ukx/a.json', 'src/dex/a.json']);
    }
  });

  test('ignores nothing without patterns', () => {
    const matcher = new IgnoreMatcher(undefined, { languages });

    expect(FILES.filter(matcher.forLocalFiles(FILES))).toEqual([]);
    expect(FILES.filter(matcher.forProjectFiles(false))).toEqual([]);
  });
});
