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

const group = { source: '/src/**/*.json' };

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
      expect(FILES.filter(matcher.forProjectFiles(group, true)).sort()).toEqual([...ignored].sort());
    });

    test('ignores at least the same project files when preserve_hierarchy is off', () => {
      const isIgnored = matcher.forProjectFiles(group, false);

      expect(ignored.filter((file) => !isIgnored(file))).toEqual([]);
      // The upload strips the common `src/` directory from the project paths.
      expect(ignored.filter((file) => !isIgnored(file.replace('src/', '')))).toEqual([]);
    });
  });

  test('substitutes file placeholders with names containing $ literally', () => {
    const files = ['src/a$&b.json', 'src/c$$d.json'];
    const matcher = new IgnoreMatcher(['/src/%original_file_name%'], { languages });

    expect(files.filter(matcher.forLocalFiles(files))).toEqual(files);
  });

  test('a folder pattern ignores only that folder when preserve_hierarchy is off', () => {
    const isIgnored = new IgnoreMatcher(['/src/vendor'], { languages }).forProjectFiles(group, false);
    expect(['app.json', 'vendor/lib.json', 'vendor2/lib.json'].filter(isIgnored)).toEqual(['vendor/lib.json']);
  });

  test('accepts project paths with a leading slash', () => {
    expect(new IgnoreMatcher(['/src/vendor'], { languages }).forProjectFiles(group, true)('/src/vendor/lib.json')).toBe(
      true,
    );
  });

  test.each([
    ['/src/*.json', '/app/%original_file_name%', '/src/skip*.json', 'app/skip1.json', 'app/keep.json'],
    [
      '/src/**/*.json',
      '/app/%original_path%/%file_name%.json',
      '/src/vendor',
      'app/src/vendor/a/x.json',
      'app/src/x.json',
    ],
    ['/src/**/*.json', '/app/**/%original_file_name%', '/src/vendor/**', 'app/src/vendor/x.json', 'app/src/x.json'],
    ['/src/*.json', '/app/%original_file_name%', '/app/skip.json', 'app/skip.json', 'app/keep.json'],
  ])('matches a %s file uploaded to %s against %s', (source, dest, pattern, ignored, kept) => {
    const isIgnored = new IgnoreMatcher([pattern], { languages }).forProjectFiles({ source, dest }, true);

    expect([ignored, kept].filter(isIgnored)).toEqual([ignored]);
  });

  test('matches a renamed file against its local name', () => {
    const matcher = new IgnoreMatcher(['/src/en.json'], { languages });

    expect(
      matcher.forProjectFiles({ source: '/src/en.json', dest: '/app/messages.json' }, true)('app/messages.json'),
    ).toBe(true);
  });

  test('does not guess which folder a file came from when dest drops it', () => {
    const matcher = new IgnoreMatcher(['/src/build/**', '/src/x.json'], { languages });
    const isIgnored = matcher.forProjectFiles({ source: '/src/**/*.json', dest: '/app/%original_file_name%' }, true);

    expect(isIgnored('app/x.json')).toBe(false);
  });

  test('applies server and file language mappings', () => {
    const matcher = new IgnoreMatcher(['/src/%two_letters_code%/**'], {
      languages,
      serverLanguageMapping: { de: { two_letters_code: 'dex' } } as unknown as ProjectsGroupsModel.LanguageMapping,
      fileLanguageMapping: { two_letters_code: { uk: 'ukx' } },
    });
    const files = ['src/uk/a.json', 'src/ukx/a.json', 'src/de/a.json', 'src/dex/a.json'];

    for (const isIgnored of [matcher.forLocalFiles(files), matcher.forProjectFiles(group, true)]) {
      expect(files.filter(isIgnored)).toEqual(['src/ukx/a.json', 'src/dex/a.json']);
    }
  });

  test('ignores nothing without patterns', () => {
    const matcher = new IgnoreMatcher(undefined, { languages });

    expect(FILES.filter(matcher.forLocalFiles(FILES))).toEqual([]);
    expect(FILES.filter(matcher.forProjectFiles(group, false))).toEqual([]);
  });
});
