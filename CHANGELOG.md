# Changelog

## [5.6.1](https://github.com/crowdin/crowdin-cli/compare/5.6.0...5.6.1) (2026-11-30)


### Bug Fixes

* browser auth validation ([#1190](https://github.com/crowdin/crowdin-cli/issues/1190)) ([92b1d51](https://github.com/crowdin/crowdin-cli/commit/92b1d519e72d630f210156e7751925717ff646cc))
* **build:** disable bunfig.toml and .env autoload in compiled binaries ([#1189](https://github.com/crowdin/crowdin-cli/issues/1189)) ([c08f3e3](https://github.com/crowdin/crowdin-cli/commit/c08f3e355994cf44e89dddb2713fffed02f0c420))
* comment list exit codes, string list --file, upload dry run on a missing branch ([#1169](https://github.com/crowdin/crowdin-cli/issues/1169)) ([a7d1491](https://github.com/crowdin/crowdin-cli/commit/a7d14919851a9fe46a3a54c42385fe7074460280))
* **config:** print invalid configuration title once in lint ([#1188](https://github.com/crowdin/crowdin-cli/issues/1188)) ([2b801fb](https://github.com/crowdin/crowdin-cli/commit/2b801fbecb7c7fcbcb7ee0961523ef502e1c2f91))
* parse number options in the builder ([#1170](https://github.com/crowdin/crowdin-cli/issues/1170)) ([3558fce](https://github.com/crowdin/crowdin-cli/commit/3558fce3667ae49d1a041aac78495790284222af))
* reject conflicting options in the builder, exit 2 ([#1172](https://github.com/crowdin/crowdin-cli/issues/1172)) ([5d2ee2d](https://github.com/crowdin/crowdin-cli/commit/5d2ee2d3c7c34030323e6d209cf8a3b3d5899b26))
* **upload:** don't create labels on a dry run ([#1179](https://github.com/crowdin/crowdin-cli/issues/1179)) ([81954a2](https://github.com/crowdin/crowdin-cli/commit/81954a2087386a976ea5059ca02007746882d5a6))
* **upload:** list only files a source dry run would upload ([#1183](https://github.com/crowdin/crowdin-cli/issues/1183)) ([07705fb](https://github.com/crowdin/crowdin-cli/commit/07705fb39a0e61eba93e1f23ae01f414cf2c9d70))
* **upload:** match obsolete files of a dest group by its dest ([#1173](https://github.com/crowdin/crowdin-cli/issues/1173)) ([956f1a9](https://github.com/crowdin/crowdin-cli/commit/956f1a901afb5cbe19dd704f1693e41f88f58be4))

# [5.6.0](https://github.com/crowdin/crowdin-cli/compare/5.5.0...5.6.0) (2026-11-05)


### Bug Fixes

* **auto-translate:** fail when the MT engine lookup fails ([#1155](https://github.com/crowdin/crowdin-cli/issues/1155)) ([a3a0a86](https://github.com/crowdin/crowdin-cli/commit/a3a0a865a5e85638527bc343fc3decb331a07c2b))
* **auto-translate:** filter MT languages by the engine's language pairs ([#1168](https://github.com/crowdin/crowdin-cli/issues/1168)) ([b5e59f6](https://github.com/crowdin/crowdin-cli/commit/b5e59f6540744c36a69ecf71aca10fb3e891439d))
* **deps:** patch vulnerable transitive dependencies ([#1160](https://github.com/crowdin/crowdin-cli/issues/1160)) ([c46f150](https://github.com/crowdin/crowdin-cli/commit/c46f150d600b51f503dba7e9eae0ee058d607cbb))
* **download:** retry the build while another build is in progress ([#1165](https://github.com/crowdin/crowdin-cli/issues/1165)) ([dd36409](https://github.com/crowdin/crowdin-cli/commit/dd36409c6528b9ba36f8913c070c536ab12855a8))
* **upload:** report files skipped while being updated, refactor services and commands ([#1164](https://github.com/crowdin/crowdin-cli/issues/1164)) ([5b85636](https://github.com/crowdin/crowdin-cli/commit/5b85636840ecc53af0f53c7c56091a5c97838968))


### Features

* add native Windows arm64 binary ([#1166](https://github.com/crowdin/crowdin-cli/issues/1166)) ([ea331b9](https://github.com/crowdin/crowdin-cli/commit/ea331b94094d7cfeb53b3fe46ba1a805abf50fda))
* **app:** install apps from a manifest URL ([#1167](https://github.com/crowdin/crowdin-cli/issues/1167)) ([873939b](https://github.com/crowdin/crowdin-cli/commit/873939b68d0c8f68e9fbd8163c1f2945a0bcd788))
* **app:** wait for integration jobs with app api --wait ([#1156](https://github.com/crowdin/crowdin-cli/issues/1156)) ([fae6d6e](https://github.com/crowdin/crowdin-cli/commit/fae6d6e82772f3590621bd4b258b6beb39615b60))
* **download:** add --no- forms of the export option flags ([#1157](https://github.com/crowdin/crowdin-cli/issues/1157)) ([cb2d12d](https://github.com/crowdin/crowdin-cli/commit/cb2d12da3095ba16e25d02d6acc475149c54e4c4))

# [5.5.0](https://github.com/crowdin/crowdin-cli/compare/5.4.0...5.5.0) (2026-10-21)


### Bug Fixes

* **app:** name the declared method when an app call hits the wrong verb ([#1151](https://github.com/crowdin/crowdin-cli/issues/1151)) ([25a49d9](https://github.com/crowdin/crowdin-cli/commit/25a49d975bc0d6ae83cd6576698362411b3866f3))
* **app:** query the new Crowdin Store API on install ([#1153](https://github.com/crowdin/crowdin-cli/issues/1153)) ([ec606a8](https://github.com/crowdin/crowdin-cli/commit/ec606a8907f367d54ba6df418fb163da83b80b26))
* **auto-translate:** stop requiring a config file ([#1149](https://github.com/crowdin/crowdin-cli/issues/1149)) ([20d529d](https://github.com/crowdin/crowdin-cli/commit/20d529da34975c4d2a4839b8de3c1f76c04fc763))


### Features

* **ai-prompt:** add ai-prompt list command ([#1152](https://github.com/crowdin/crowdin-cli/issues/1152)) ([e57fd37](https://github.com/crowdin/crowdin-cli/commit/e57fd37cb7c9aa73a6bc869a9cd3a569f243cfd7))

# [5.4.0](https://github.com/crowdin/crowdin-cli/compare/5.3.0...5.4.0) (2026-10-16)


### Bug Fixes

* **config:** treat a trailing slash in ignore patterns as a folder ([#1127](https://github.com/crowdin/crowdin-cli/issues/1127)) ([6b07e4f](https://github.com/crowdin/crowdin-cli/commit/6b07e4fc13d94acd9c6209940586e5af3b120574))
* plain/json output fixes and file download --language export filters ([#1137](https://github.com/crowdin/crowdin-cli/issues/1137)) ([cb005a4](https://github.com/crowdin/crowdin-cli/commit/cb005a471b6be45c68ec33afe162997e96290197))


### Features

* **app:** add methods and api subcommands ([#1145](https://github.com/crowdin/crowdin-cli/issues/1145)) ([335a2aa](https://github.com/crowdin/crowdin-cli/commit/335a2aa33c9d5451c7462ae389c9913bff65bd2d))
* **auto-translate:** add --async, status and list ([#1140](https://github.com/crowdin/crowdin-cli/issues/1140)) ([e2c413a](https://github.com/crowdin/crowdin-cli/commit/e2c413a4af280f27b7b5c464efb1be8155207f37))
* **screenshot:** upload a directory of screenshots ([#1141](https://github.com/crowdin/crowdin-cli/issues/1141)) ([f3bb539](https://github.com/crowdin/crowdin-cli/commit/f3bb539aa1f39c4f993e24b095555b6a4ff21202))

# [5.3.0](https://github.com/crowdin/crowdin-cli/compare/5.2.0...5.3.0) (2026-09-24)


### Bug Fixes

* **build:** compile with Bun 1.4.2 so macOS 27 doesn't SIGKILL the binaries ([#1125](https://github.com/crowdin/crowdin-cli/issues/1125)) ([61933bb](https://github.com/crowdin/crowdin-cli/commit/61933bb42c605937b48ba04c9897fab8596485b0))


### Features

* add style-guide command ([#1126](https://github.com/crowdin/crowdin-cli/issues/1126)) ([089b414](https://github.com/crowdin/crowdin-cli/commit/089b4145d34b3900966c3703cc34720ae98119aa))
* **language:** show text direction and plural categories with --verbose ([#1124](https://github.com/crowdin/crowdin-cli/issues/1124)) ([3bf7586](https://github.com/crowdin/crowdin-cli/commit/3bf7586a8e7ee84fc0e816c8ebab21641bba0eb1))

# [5.2.0](https://github.com/crowdin/crowdin-cli/compare/5.1.0...5.2.0) (2026-09-21)


### Features

* add --assigned filter to tm and glossary list ([#1118](https://github.com/crowdin/crowdin-cli/issues/1118)) ([2f5f65d](https://github.com/crowdin/crowdin-cli/commit/2f5f65de40b0212dd26ecf5b8383d49b54095693))

# [5.1.0](https://github.com/crowdin/crowdin-cli/compare/5.0.2...5.1.0) (2026-09-17)


### Bug Fixes

* **download:** keep downloading sources past a failed file ([#1116](https://github.com/crowdin/crowdin-cli/issues/1116)) ([b2687fb](https://github.com/crowdin/crowdin-cli/commit/b2687fbd1a40875d4fb761ae5086a17280d17f1d))
* **output:** always carry the exit code in a json/toon error record ([#1115](https://github.com/crowdin/crowdin-cli/issues/1115)) ([175b5cd](https://github.com/crowdin/crowdin-cli/commit/175b5cd5d2b2fbcdb335da552e195c9fe1056d02))
* **scheme:** reject an empty column in --scheme ([#1114](https://github.com/crowdin/crowdin-cli/issues/1114)) ([cc489bb](https://github.com/crowdin/crowdin-cli/commit/cc489bbdf34234cea6dd13ae36a8c0ccec696a74))


### Features

* add login command ([#1094](https://github.com/crowdin/crowdin-cli/issues/1094)) ([e6e2419](https://github.com/crowdin/crowdin-cli/commit/e6e24196b229f534d468a5b3f682e12ba2ad2435))

## [5.0.2](https://github.com/crowdin/crowdin-cli/compare/5.0.1...5.0.2) (2026-09-04)


### Bug Fixes

* **branch:** normalize unsupported characters in branch names ([#1104](https://github.com/crowdin/crowdin-cli/issues/1104)) ([3cdcd5a](https://github.com/crowdin/crowdin-cli/commit/3cdcd5aa2804e331f5f657d5c552269f178adf45))
* **distribution:** stop the release spinner printing "null%" ([#1100](https://github.com/crowdin/crowdin-cli/issues/1100)) ([7d3085c](https://github.com/crowdin/crowdin-cli/commit/7d3085c812d8b5480cc09ee5b7b4d4a52068e113))
* **download:** exit non-zero when the translations build fails ([#1105](https://github.com/crowdin/crowdin-cli/issues/1105)) ([f628cfd](https://github.com/crowdin/crowdin-cli/commit/f628cfdb104b79373a9979295b2f1dce2affcdd1))
* **download:** send explicit false export options ([#1111](https://github.com/crowdin/crowdin-cli/issues/1111)) ([9116a72](https://github.com/crowdin/crowdin-cli/commit/9116a721f7b4da972ae9ef876eecb7e1335e7285))
* exit non-zero when a command bails without doing its work ([#1106](https://github.com/crowdin/crowdin-cli/issues/1106)) ([e566a3a](https://github.com/crowdin/crowdin-cli/commit/e566a3a593d119a22b89bd603a4966a8a1959502))
* **project:** enforce required options and warn on failed browser open ([#1103](https://github.com/crowdin/crowdin-cli/issues/1103)) ([81da7a1](https://github.com/crowdin/crowdin-cli/commit/81da7a116d3a98d41913b3c0f26c9a20aef9dbe4))
* **upload:** honour `multilingual: true` when uploading translations ([#1109](https://github.com/crowdin/crowdin-cli/issues/1109)) ([74c886e](https://github.com/crowdin/crowdin-cli/commit/74c886edd085318cddcd3848329a95f3aa7ab3c3))
* **upload:** report in-project paths in upload sources output ([#1097](https://github.com/crowdin/crowdin-cli/issues/1097)) ([c0a4f40](https://github.com/crowdin/crowdin-cli/commit/c0a4f40b8bbcb672ced6b7a321ab573b61e6bd7d))

## [5.0.1](https://github.com/crowdin/crowdin-cli/compare/5.0.0...5.0.1) (2026-08-31)


### Bug Fixes

* **app:** bump api client for --force uninstall ([#1090](https://github.com/crowdin/crowdin-cli/issues/1090)) ([4ff9970](https://github.com/crowdin/crowdin-cli/commit/4ff99704845a9761131fb0e83b79b1fb843251fd))
* tm/glossary import update ([#1093](https://github.com/crowdin/crowdin-cli/issues/1093)) ([0e89ebc](https://github.com/crowdin/crowdin-cli/commit/0e89ebc0091559df24bf4008be3385e81df5d12a))
* various bug fixes ([#1079](https://github.com/crowdin/crowdin-cli/issues/1079)) ([1cb6e7d](https://github.com/crowdin/crowdin-cli/commit/1cb6e7d968ef1c484495321a22a994b44452a19f))
* various fixes for output issues ([#1078](https://github.com/crowdin/crowdin-cli/issues/1078)) ([bc6cfc7](https://github.com/crowdin/crowdin-cli/commit/bc6cfc782e615cd4284214c3228541f78163c51e))

# [5.0.0](https://github.com/crowdin/crowdin-cli/compare/4.15.1...5.0.0) (2026-08-26)

Crowdin CLI 5.0 is a complete rewrite - from Java to TypeScript, powered by [Bun](https://bun.sh): a single self-contained binary with instant startup, machine-readable output for scripts and AI agents, and more. The commands, `crowdin.yml` configuration, and exit codes stay the same.

See the [announcement](https://crowdin.github.io/crowdin-cli/blog/2026/08/26/cli-v5) for the highlights, breaking changes, and migration examples.

## [4.15.1](https://github.com/crowdin/crowdin-cli/compare/4.15.0...4.15.1) (2026-08-20)


### Bug Fixes

* **context:** detect the AI context section by its markers ([#1074](https://github.com/crowdin/crowdin-cli/issues/1074)) ([5a2a99e](https://github.com/crowdin/crowdin-cli/commit/5a2a99e98f08d2b0f6e5ef8b80c12d05c00e7456))
* trim dest ** prefix only at a path-segment boundary ([#1075](https://github.com/crowdin/crowdin-cli/issues/1075)) ([a2c0b43](https://github.com/crowdin/crowdin-cli/commit/a2c0b436924d3970b084e62898a793d923cdd590))

# [4.15.0](https://github.com/crowdin/crowdin-cli/compare/4.14.4...4.15.0) (2026-07-23)


### Features

* file context update ([#1053](https://github.com/crowdin/crowdin-cli/issues/1053)) ([8d70b70](https://github.com/crowdin/crowdin-cli/commit/8d70b70488679d6ab3afc76b33586816ad8e68de))
* show error message on build fail ([#1051](https://github.com/crowdin/crowdin-cli/issues/1051)) ([ea76cf0](https://github.com/crowdin/crowdin-cli/commit/ea76cf026bdda6b85a9d76485dc2b44d926ae58a))

## [4.14.4](https://github.com/crowdin/crowdin-cli/compare/4.14.3...4.14.4) (2026-07-15)


### Bug Fixes

* correct Java version check and PATH setup in install scripts ([#1044](https://github.com/crowdin/crowdin-cli/issues/1044)) ([0c28481](https://github.com/crowdin/crowdin-cli/commit/0c284812bb382d63c22d676d12a0cd0461223a1e)), closes [#840](https://github.com/crowdin/crowdin-cli/issues/840) [#707](https://github.com/crowdin/crowdin-cli/issues/707)
* delete obsolete usage for string based projects ([#1047](https://github.com/crowdin/crowdin-cli/issues/1047)) ([9bb1a8c](https://github.com/crowdin/crowdin-cli/commit/9bb1a8c49112f31675cb759e1e0f2a81d71c42b3))
* identical file names upload ([#1042](https://github.com/crowdin/crowdin-cli/issues/1042)) ([69ed001](https://github.com/crowdin/crowdin-cli/commit/69ed0018a43a7778edddaadda0b46aa66bf9b51b))
* respect ignore patterns with language placeholders on upload translations ([#1032](https://github.com/crowdin/crowdin-cli/issues/1032)) ([7a9fbdf](https://github.com/crowdin/crowdin-cli/commit/7a9fbdf25bbe2febd4fad2a37f812ec6d93bb1b3))

## [4.14.3](https://github.com/crowdin/crowdin-cli/compare/4.14.2...4.14.3) (2026-06-11)


### Bug Fixes

* allow trailing slash in the base_url ([#1023](https://github.com/crowdin/crowdin-cli/issues/1023)) ([a97d275](https://github.com/crowdin/crowdin-cli/commit/a97d2754f37933b08ace9a77ac92a56dac897d8d))
* escape square brackets in `Utils.regexPath` (`--delete-obsolete` deleting valid files) ([#1029](https://github.com/crowdin/crowdin-cli/issues/1029)) ([8013009](https://github.com/crowdin/crowdin-cli/commit/80130099887d0b6f1b850e23cf12d37e59e7f731))
* prevent premature timeout when uploading large translation files ([#1026](https://github.com/crowdin/crowdin-cli/issues/1026)) ([f7534dc](https://github.com/crowdin/crowdin-cli/commit/f7534dc31eec23eb9c01457364ab5ea6bd9aec90))
* update error handling for import translations ([#1027](https://github.com/crowdin/crowdin-cli/issues/1027)) ([688f8ef](https://github.com/crowdin/crowdin-cli/commit/688f8efcab59e1ad14da71410b586d885f06da3b))

## [4.14.2](https://github.com/crowdin/crowdin-cli/compare/4.14.1...4.14.2) (2026-04-23)


### Bug Fixes

* asterisks in sources ([#1015](https://github.com/crowdin/crowdin-cli/issues/1015)) ([7a22022](https://github.com/crowdin/crowdin-cli/commit/7a2202287f090047b2a8d36e750c42fad3f10044))
* disabled target languages warning ([#1008](https://github.com/crowdin/crowdin-cli/issues/1008)) ([d608b11](https://github.com/crowdin/crowdin-cli/commit/d608b11982da6a3c7e3b750762fee8b31c36f251))
* show translation status 100% when nothing to translate ([#1018](https://github.com/crowdin/crowdin-cli/issues/1018)) ([cfa052c](https://github.com/crowdin/crowdin-cli/commit/cfa052c9a4ab661efa4b8dced8487259c39902d3))

## [4.14.1](https://github.com/crowdin/crowdin-cli/compare/4.14.0...4.14.1) (2026-03-13)


### Bug Fixes

* cache in upload sources ([#1000](https://github.com/crowdin/crowdin-cli/issues/1000)) ([4a163cb](https://github.com/crowdin/crowdin-cli/commit/4a163cb79d6735e1665a5be65c7ddea5c8143f53))
* file and overwrite parameters in the context commands ([#991](https://github.com/crowdin/crowdin-cli/issues/991)) ([af4b9e6](https://github.com/crowdin/crowdin-cli/commit/af4b9e690299d7d63c3b326e00718e011e1c4bce))

# [4.14.0](https://github.com/crowdin/crowdin-cli/compare/4.13.0...4.14.0) (2026-02-23)


### Features

* add export_languages support in the config file ([#985](https://github.com/crowdin/crowdin-cli/issues/985)) ([8234dac](https://github.com/crowdin/crowdin-cli/commit/8234dac59253d733ebbd15af7fb5e6b420d1801b))
* add source file existence validation to config lint ([#976](https://github.com/crowdin/crowdin-cli/issues/976)) ([37573aa](https://github.com/crowdin/crowdin-cli/commit/37573aad1c652775d7398c9aa3cb3b2bf40173f1))
* log cache saving path in verbose mode ([#986](https://github.com/crowdin/crowdin-cli/issues/986)) ([9243204](https://github.com/crowdin/crowdin-cli/commit/924320486a9cc88c330bd5057c53861ebd5abcd9))
* pre-translate, add exclude-language option ([#982](https://github.com/crowdin/crowdin-cli/issues/982)) ([079c871](https://github.com/crowdin/crowdin-cli/commit/079c871060260e48d19e3e431635bba30e394f64))
* strings context management ([#987](https://github.com/crowdin/crowdin-cli/issues/987)) ([91c66e0](https://github.com/crowdin/crowdin-cli/commit/91c66e094286680386fef313b49baae8fd1e5c8d))

# [4.13.0](https://github.com/crowdin/crowdin-cli/compare/4.12.0...4.13.0) (2026-01-20)


### Bug Fixes

* uploaded sources with cache ([#974](https://github.com/crowdin/crowdin-cli/issues/974)) ([73e1ba1](https://github.com/crowdin/crowdin-cli/commit/73e1ba1e5f7e9244e37d70cb3af20674dbe90786))


### Features

* import translations ([#968](https://github.com/crowdin/crowdin-cli/issues/968)) ([c90d2e5](https://github.com/crowdin/crowdin-cli/commit/c90d2e5df43ea69772e2505688ac54fc48ac734a))
* log async operation id for verbose output ([#975](https://github.com/crowdin/crowdin-cli/issues/975)) ([1724c26](https://github.com/crowdin/crowdin-cli/commit/1724c268049e8ba184f2b802d65b20dead7a9c90))

# [4.12.0](https://github.com/crowdin/crowdin-cli/compare/4.11.0...4.12.0) (2025-12-02)


### Bug Fixes

* add retry logic for connection timeout errors ([#955](https://github.com/crowdin/crowdin-cli/issues/955)) ([54efa9d](https://github.com/crowdin/crowdin-cli/commit/54efa9d511ab34fdf631e781fa73b5189e27e631))
* **pre-translate:** align parameter validations with API ([#956](https://github.com/crowdin/crowdin-cli/issues/956)) ([4a45d39](https://github.com/crowdin/crowdin-cli/commit/4a45d3944cd95701d10d34933bc8f31bcbaa4102))


### Features

* upload sources with cache ([#959](https://github.com/crowdin/crowdin-cli/issues/959)) ([0bdbadd](https://github.com/crowdin/crowdin-cli/commit/0bdbadd1266eadf38e16ac287b9d1007b6a50c03))

# [4.11.0](https://github.com/crowdin/crowdin-cli/compare/4.10.0...4.11.0) (2025-09-03)


### Bug Fixes

* delete-obsolete to accept plus in file names ([#948](https://github.com/crowdin/crowdin-cli/issues/948)) ([535422d](https://github.com/crowdin/crowdin-cli/commit/535422d376c7befddae6ceb2e7792bdb2386ed65))
* improved error message ([#945](https://github.com/crowdin/crowdin-cli/issues/945)) ([1b36c11](https://github.com/crowdin/crowdin-cli/commit/1b36c1191f42c99a5efa0039fef30b2f7c326f5c))
* MT error message for insufficient permissions ([#950](https://github.com/crowdin/crowdin-cli/issues/950)) ([93afa7d](https://github.com/crowdin/crowdin-cli/commit/93afa7d0a61769f262594d83f41c447256ad31cc))


### Features

* improve error message for 403 error ([#946](https://github.com/crowdin/crowdin-cli/issues/946)) ([3485c8b](https://github.com/crowdin/crowdin-cli/commit/3485c8b45fc3c79d4f947cffd2bb1c7a0173649c))
* optional destination for upload translation command ([#947](https://github.com/crowdin/crowdin-cli/issues/947)) ([b4da9f0](https://github.com/crowdin/crowdin-cli/commit/b4da9f0a33d46c850ea4a26a0d479ef1bfc375c1))
* xliff parameter to upload offline translation file ([#944](https://github.com/crowdin/crowdin-cli/issues/944)) ([ed2b599](https://github.com/crowdin/crowdin-cli/commit/ed2b599709af494ff8a69dbcf6a8f76afe0582d4))

# [4.10.0](https://github.com/crowdin/crowdin-cli/compare/4.9.1...4.10.0) (2025-08-22)


### Bug Fixes

* file update for soft match ([#942](https://github.com/crowdin/crowdin-cli/issues/942)) ([e618716](https://github.com/crowdin/crowdin-cli/commit/e6187162a5890b912865468df0648b80a8a27e2d))
* file upload include branch in dest ([#941](https://github.com/crowdin/crowdin-cli/issues/941)) ([569e593](https://github.com/crowdin/crowdin-cli/commit/569e593706547ea2369a8969029590956c5fdd95))
* re-init generates invalid yml ([#943](https://github.com/crowdin/crowdin-cli/issues/943)) ([e589dc0](https://github.com/crowdin/crowdin-cli/commit/e589dc0db6593073e0f8934ad541a5af62b68527))


### Features

* file context ([#937](https://github.com/crowdin/crowdin-cli/issues/937)) ([65b50dd](https://github.com/crowdin/crowdin-cli/commit/65b50dddb465e539a6c361650a42f7e4904b956b))

## [4.9.1](https://github.com/crowdin/crowdin-cli/compare/4.9.0...4.9.1) (2025-08-01)


### Bug Fixes

* lookup file with different extension ([#935](https://github.com/crowdin/crowdin-cli/issues/935)) ([6df143a](https://github.com/crowdin/crowdin-cli/commit/6df143a4573670ca05614795c2161fda65fad211))
* upload action when branch is created ([#934](https://github.com/crowdin/crowdin-cli/issues/934)) ([c17afef](https://github.com/crowdin/crowdin-cli/commit/c17afef327ef2ad77c25ea5728f11fdcc101cfdf))

# [4.9.0](https://github.com/crowdin/crowdin-cli/compare/4.8.0...4.9.0) (2025-07-10)


### Features

* bundle command improvements ([#929](https://github.com/crowdin/crowdin-cli/issues/929)) ([f36f853](https://github.com/crowdin/crowdin-cli/commit/f36f8530fd1e027d2379806fb2583176ecab3973))
* init command rework ([#922](https://github.com/crowdin/crowdin-cli/issues/922)) ([a6d2a8e](https://github.com/crowdin/crowdin-cli/commit/a6d2a8e13d6f4234bcae8b343459dcdf592c3906))

# [4.8.0](https://github.com/crowdin/crowdin-cli/compare/4.7.1...4.8.0) (2025-06-24)


### Features

* pre-translate with detailed output ([#923](https://github.com/crowdin/crowdin-cli/issues/923)) ([e049dfd](https://github.com/crowdin/crowdin-cli/commit/e049dfd20f3a18b36e3ac561fe994cef2e723fc5))

## [4.7.1](https://github.com/crowdin/crowdin-cli/compare/4.7.0...4.7.1) (2025-06-05)


### Bug Fixes

* add normalize support to branch commands ([#920](https://github.com/crowdin/crowdin-cli/issues/920)) ([fb9b47b](https://github.com/crowdin/crowdin-cli/commit/fb9b47b778d2edfa06703805560f034f7f1ee937))

# [4.7.0](https://github.com/crowdin/crowdin-cli/compare/4.6.1...4.7.0) (2025-03-31)


### Bug Fixes

* api exceptions messages ([#914](https://github.com/crowdin/crowdin-cli/issues/914)) ([9d5514e](https://github.com/crowdin/crowdin-cli/commit/9d5514e056c1c3d55a6141a544e683c747b2f451))
* suppress config file location logs when --plain was provided ([#903](https://github.com/crowdin/crowdin-cli/issues/903)) ([4867d9e](https://github.com/crowdin/crowdin-cli/commit/4867d9eb4ecace1defd0a55dd96f5f9f92b9cc04))
* throw error after retries fail ([#912](https://github.com/crowdin/crowdin-cli/issues/912)) ([6bcd602](https://github.com/crowdin/crowdin-cli/commit/6bcd602cd2f909710edb730b5a3e3b9eedc2f1c0))


### Features

* validate MT languages ([#904](https://github.com/crowdin/crowdin-cli/issues/904)) ([702f2a3](https://github.com/crowdin/crowdin-cli/commit/702f2a39fdc12524574c02cae2acfdc2deb8b2dc))

## [4.6.1](https://github.com/crowdin/crowdin-cli/compare/4.6.0...4.6.1) (2025-02-18)


### Bug Fixes

* distribution not found exit code ([#901](https://github.com/crowdin/crowdin-cli/issues/901)) ([c57e636](https://github.com/crowdin/crowdin-cli/commit/c57e636a8e84e203791828e19b6d99280e33244c))
* file lookup error ([#900](https://github.com/crowdin/crowdin-cli/issues/900)) ([0259427](https://github.com/crowdin/crowdin-cli/commit/0259427c5440185a1ca13a2b76a72e064150faae))

# [4.6.0](https://github.com/crowdin/crowdin-cli/compare/4.5.2...4.6.0) (2025-02-11)


### Bug Fixes

* branch alias for 'distribution add' and 'task add' commands ([#892](https://github.com/crowdin/crowdin-cli/issues/892)) ([a5467bd](https://github.com/crowdin/crowdin-cli/commit/a5467bd8a99e6dc22e89c35feedc9479a59218e6))


### Features

* bundle download retries on fail ([#893](https://github.com/crowdin/crowdin-cli/issues/893)) ([f84237a](https://github.com/crowdin/crowdin-cli/commit/f84237a57b2f57df7496d8814b928be99d23af73))
* distribution edit command ([#897](https://github.com/crowdin/crowdin-cli/issues/897)) ([815df9a](https://github.com/crowdin/crowdin-cli/commit/815df9a16d6347e42604de663aa40ccb488a6927))
* print config file location ([#898](https://github.com/crowdin/crowdin-cli/issues/898)) ([2919455](https://github.com/crowdin/crowdin-cli/commit/2919455d9f7590e14338995a7f0a565da19b15ea))

## [4.5.2](https://github.com/crowdin/crowdin-cli/compare/4.5.1...4.5.2) (2025-01-24)


### Bug Fixes

* double asterisk ([#888](https://github.com/crowdin/crowdin-cli/issues/888)) ([bf6f855](https://github.com/crowdin/crowdin-cli/commit/bf6f855e52c258cd6aa27c754b3575695f6db6d7))
* download multilingual files with dest param ([#889](https://github.com/crowdin/crowdin-cli/issues/889)) ([6be2ca8](https://github.com/crowdin/crowdin-cli/commit/6be2ca8fd09aac6c962d9910d06f3f2aa9f64473))

## [4.5.1](https://github.com/crowdin/crowdin-cli/compare/4.5.0...4.5.1) (2025-01-17)


### Bug Fixes

* creds as args via cmd ([#885](https://github.com/crowdin/crowdin-cli/issues/885)) ([4d48fc6](https://github.com/crowdin/crowdin-cli/commit/4d48fc6a846735180a0e47653a110143baea5f3d))
* docker build ci ([#876](https://github.com/crowdin/crowdin-cli/issues/876)) ([a0345b8](https://github.com/crowdin/crowdin-cli/commit/a0345b837371288062b4c64d874df03bbdd8cf6d))
* messages filename ([#887](https://github.com/crowdin/crowdin-cli/issues/887)) ([5331d62](https://github.com/crowdin/crowdin-cli/commit/5331d62c6f628799eef03f4fdd5465a031907d1b))
* suppress progress output for crowdin file download with --no-progress ([#880](https://github.com/crowdin/crowdin-cli/issues/880)) ([139bc9b](https://github.com/crowdin/crowdin-cli/commit/139bc9bfb9c157c193a490fa5dab7a83c3008fa2))

# [4.5.0](https://github.com/crowdin/crowdin-cli/compare/4.4.1...4.5.0) (2024-12-13)


### Bug Fixes

* add task command: remove skip untranslated strings option ([#874](https://github.com/crowdin/crowdin-cli/issues/874)) ([6265f98](https://github.com/crowdin/crowdin-cli/commit/6265f984f9c54c389537bb614acc4ca8bfcd82b6))


### Features

* multiplatform docker build ([#872](https://github.com/crowdin/crowdin-cli/issues/872)) ([8860da5](https://github.com/crowdin/crowdin-cli/commit/8860da5cbf4d10a5473f7634f2da4023d8d16c77))

## [4.4.1](https://github.com/crowdin/crowdin-cli/compare/4.4.0...4.4.1) (2024-12-04)


### Bug Fixes

* file lookup w/o extension ([#870](https://github.com/crowdin/crowdin-cli/issues/870)) ([e68bec0](https://github.com/crowdin/crowdin-cli/commit/e68bec07d60069ce17fb94c0e5849ca7bd609fc1))

# [4.4.0](https://github.com/crowdin/crowdin-cli/compare/4.3.0...4.4.0) (2024-11-25)


### Bug Fixes

* api library upgrade & fix tasks creation ([#864](https://github.com/crowdin/crowdin-cli/issues/864)) ([4212244](https://github.com/crowdin/crowdin-cli/commit/4212244c02b4c21027d4233e00abd2c92c2e96d6))
* pre translate ai prompt id for sb projects ([#867](https://github.com/crowdin/crowdin-cli/issues/867)) ([7b93ceb](https://github.com/crowdin/crowdin-cli/commit/7b93ceb15d99aa0957b2ec425967054b63c73bbb))


### Features

* app commands ([#868](https://github.com/crowdin/crowdin-cli/issues/868)) ([e07c17a](https://github.com/crowdin/crowdin-cli/commit/e07c17a1e6a2663dca6ddbd09d2e7045e82b4238))
* bundle browse command ([#866](https://github.com/crowdin/crowdin-cli/issues/866)) ([d5af295](https://github.com/crowdin/crowdin-cli/commit/d5af295d6508f9b6a61ce0824bb4fb5bac690c40))
* download translations alias ([#862](https://github.com/crowdin/crowdin-cli/issues/862)) ([3ec7e64](https://github.com/crowdin/crowdin-cli/commit/3ec7e642d59694fdfd37ec204984a6d57661dce1))

# [4.3.0](https://github.com/crowdin/crowdin-cli/compare/4.2.0...4.3.0) (2024-10-28)


### Bug Fixes

* **aur:** set & force java-environment=17 ([#848](https://github.com/crowdin/crowdin-cli/issues/848)) ([484d23e](https://github.com/crowdin/crowdin-cli/commit/484d23ea4efe1444064a105560e373e7fc4b9106))
* renamed init command internals ([#854](https://github.com/crowdin/crowdin-cli/issues/854)) ([ab25e24](https://github.com/crowdin/crowdin-cli/commit/ab25e24a5dc96de4738e53ef87c3c9aaa1184054))
* simplify the default crowdin.yml configuration file ([#852](https://github.com/crowdin/crowdin-cli/issues/852)) ([af8bd46](https://github.com/crowdin/crowdin-cli/commit/af8bd46c8a0f83ff4f4132126ff5adeb0d8b21b3))


### Features

* add bundle extra options ([#858](https://github.com/crowdin/crowdin-cli/issues/858)) ([102c73a](https://github.com/crowdin/crowdin-cli/commit/102c73ad6363c932fc139e7595560ec759bf2933))
* deprecate skip-untranslated-strings for task add command ([#860](https://github.com/crowdin/crowdin-cli/issues/860)) ([bb43466](https://github.com/crowdin/crowdin-cli/commit/bb4346657800cf7a4eb4f209a6be989ff5b11c1f))
* project add command ([#857](https://github.com/crowdin/crowdin-cli/issues/857)) ([626301b](https://github.com/crowdin/crowdin-cli/commit/626301b085a9fbd918493df40094c2bc8e471028))
* upload screenshots improvements ([#853](https://github.com/crowdin/crowdin-cli/issues/853)) ([32ea5f6](https://github.com/crowdin/crowdin-cli/commit/32ea5f68c28c650cdbe459d0bcdb363b0dfe2490))

# [4.2.0](https://github.com/crowdin/crowdin-cli/compare/4.1.2...4.2.0) (2024-09-23)


### Bug Fixes

* project id env priority ([#843](https://github.com/crowdin/crowdin-cli/issues/843)) ([3f2b6db](https://github.com/crowdin/crowdin-cli/commit/3f2b6dbea3c073c91f71082e8fbe656fc405ea8d))


### Features

* branch edit ([#844](https://github.com/crowdin/crowdin-cli/issues/844)) ([cb0e8eb](https://github.com/crowdin/crowdin-cli/commit/cb0e8eb02add2095cbeca9df319e1d40c2d448de))
* pre-translate whole project ([#845](https://github.com/crowdin/crowdin-cli/issues/845)) ([fd5dea8](https://github.com/crowdin/crowdin-cli/commit/fd5dea89346f58dea81cd36e8f6ef39f192101d2))

## [4.1.2](https://github.com/crowdin/crowdin-cli/compare/4.1.1...4.1.2) (2024-09-06)


### Bug Fixes

* check strings upload status ([#836](https://github.com/crowdin/crowdin-cli/issues/836)) ([e6e1416](https://github.com/crowdin/crowdin-cli/commit/e6e14169f52e73005e9767a0f87eecf43d5ee54f))

## [4.1.1](https://github.com/crowdin/crowdin-cli/compare/4.1.0...4.1.1) (2024-07-26)


### Bug Fixes

* do not throw error exit code in case of "skip untranslated files" is enabled ([#829](https://github.com/crowdin/crowdin-cli/issues/829)) ([7bce965](https://github.com/crowdin/crowdin-cli/commit/7bce9659dbce072e13eff14dc82f96b50ddb0351))

# [4.1.0](https://github.com/crowdin/crowdin-cli/compare/4.0.0...4.1.0) (2024-07-23)


### Bug Fixes

* read only system variables for properties ([#813](https://github.com/crowdin/crowdin-cli/issues/813)) ([e091e22](https://github.com/crowdin/crowdin-cli/commit/e091e22f25260903893ced2e642e1fd154e67e0c))
* screenshot delete message ([#814](https://github.com/crowdin/crowdin-cli/issues/814)) ([31a7fe1](https://github.com/crowdin/crowdin-cli/commit/31a7fe1fbc9b4c637389401a7e28dd177277a6c7))
* sequential upload for sb projects ([#815](https://github.com/crowdin/crowdin-cli/issues/815)) ([19d2654](https://github.com/crowdin/crowdin-cli/commit/19d26545c73ee5f73e75a5500a0f47d345e9d850))
* throw error if no translations were found ([#824](https://github.com/crowdin/crowdin-cli/issues/824)) ([fd62985](https://github.com/crowdin/crowdin-cli/commit/fd62985af7986463080f15a70341579d676f3bc3))


### Features

* directory parameter for pre-translate command ([#816](https://github.com/crowdin/crowdin-cli/issues/816)) ([08209dd](https://github.com/crowdin/crowdin-cli/commit/08209dd412f1456482d85e3a165ea504e952bf3a))
* validate language code ([#810](https://github.com/crowdin/crowdin-cli/issues/810)) ([84f8410](https://github.com/crowdin/crowdin-cli/commit/84f8410e7ff90a7d6a4c656b66d8b2cfad4ea1e6))

## [4.0.0](https://github.com/crowdin/crowdin-cli/compare/3.19.4...4.0.0) (2024-05-28)

* [Release Notes](https://crowdin.github.io/crowdin-cli/blog/2024/05/28/cli-v4)

## [3.19.4](https://github.com/crowdin/crowdin-cli/compare/3.19.3...3.19.4) (2024-05-16)


### Bug Fixes

* correct detection of obsolete files with double asterisk pattern ([#794](https://github.com/crowdin/crowdin-cli/issues/794)) ([2359e90](https://github.com/crowdin/crowdin-cli/commit/2359e900736d9f32b784a513d48465990a9be867))

## [3.19.3](https://github.com/crowdin/crowdin-cli/compare/3.19.2...3.19.3) (2024-05-09)


### Bug Fixes

* correct detection of obsolete files ([#776](https://github.com/crowdin/crowdin-cli/issues/776)) ([94fb3bf](https://github.com/crowdin/crowdin-cli/commit/94fb3bf279455cdf8203b8bc16b1e081b2b63495))

## [3.19.2](https://github.com/crowdin/crowdin-cli/compare/3.19.1...3.19.2) (2024-04-02)


### Bug Fixes

* ignore pattern with language mapping in config ([#753](https://github.com/crowdin/crowdin-cli/issues/753)) ([bd66a66](https://github.com/crowdin/crowdin-cli/commit/bd66a668256513df6e57c202663f5429ab1bf94a))

## [3.19.1](https://github.com/crowdin/crowdin-cli/compare/3.19.0...3.19.1) (2024-03-27)


### Bug Fixes

* empty asterisks in translation ([#750](https://github.com/crowdin/crowdin-cli/issues/750)) ([6516846](https://github.com/crowdin/crowdin-cli/commit/6516846354d2ea0183fdfc70e013f3ce8e4a9a81))

# [3.19.0](https://github.com/crowdin/crowdin-cli/compare/3.18.0...3.19.0) (2024-03-19)


### Bug Fixes

* double asterisks in paths ([#733](https://github.com/crowdin/crowdin-cli/issues/733)) ([aa99d5e](https://github.com/crowdin/crowdin-cli/commit/aa99d5e55d1150bb91003b165b812ef7bc5eae7d))
* label descriptions ([#723](https://github.com/crowdin/crowdin-cli/issues/723)) ([04a76c8](https://github.com/crowdin/crowdin-cli/commit/04a76c8e033aa9f7235ef67c2655ef2dfc906ffe))
* message for strings based project when download ([#729](https://github.com/crowdin/crowdin-cli/issues/729)) ([c280608](https://github.com/crowdin/crowdin-cli/commit/c280608b0b7e8605b3107102b19200b377b29cbe))
* preserve hierarchy output ([#738](https://github.com/crowdin/crowdin-cli/issues/738)) ([976f01d](https://github.com/crowdin/crowdin-cli/commit/976f01dff43cd4f5b9e66852665914da4d6d3940))


### Features

* label option for screenshot upload command ([#721](https://github.com/crowdin/crowdin-cli/issues/721)) ([bb57d11](https://github.com/crowdin/crowdin-cli/commit/bb57d1164f7bf7d72848d27065dfea286ac6bee5))
* label option for string list command ([#722](https://github.com/crowdin/crowdin-cli/issues/722)) ([369ef8d](https://github.com/crowdin/crowdin-cli/commit/369ef8d5fdff14da2bf82b2eafdd9a07030b43b6))
* multilingual option ([#725](https://github.com/crowdin/crowdin-cli/issues/725)) ([31e2053](https://github.com/crowdin/crowdin-cli/commit/31e20536da54562b9dbfc68d28ba887051e6968c))
* plural strings ([#731](https://github.com/crowdin/crowdin-cli/issues/731)) ([503a974](https://github.com/crowdin/crowdin-cli/commit/503a974bc037521a9f34f0d25f465535f36e7fc6))
* set http timeout ([#734](https://github.com/crowdin/crowdin-cli/issues/734)) ([690cb22](https://github.com/crowdin/crowdin-cli/commit/690cb22b59460154278cf59fd5c595b70b2c0107))

# [3.18.0](https://github.com/crowdin/crowdin-cli/compare/3.17.0...3.18.0) (2024-02-07)


### Features

* strings based project functionality ([#714](https://github.com/crowdin/crowdin-cli/issues/714)) ([8d00c4b](https://github.com/crowdin/crowdin-cli/commit/8d00c4b8e47d6cae70ee6489e1230704aa54513e))

# [3.17.0](https://github.com/crowdin/crowdin-cli/compare/3.16.1...3.17.0) (2024-01-30)


### Features

* file command ([#708](https://github.com/crowdin/crowdin-cli/issues/708)) ([251867b](https://github.com/crowdin/crowdin-cli/commit/251867ba9b53ef972fb66b202cb5ee2c9c007212))

## [3.16.1](https://github.com/crowdin/crowdin-cli/compare/3.16.0...3.16.1) (2024-01-18)


### Bug Fixes

* windows escape symbols ([#684](https://github.com/crowdin/crowdin-cli/issues/684)) ([09a79dc](https://github.com/crowdin/crowdin-cli/commit/09a79dc065f99403a9ec4f79b5088dd498d74c98))

# [3.16.0](https://github.com/crowdin/crowdin-cli/compare/3.15.0...3.16.0) (2024-01-04)


### Bug Fixes

* Update dependencies version ([#673](https://github.com/crowdin/crowdin-cli/issues/673)) ([f9dc265](https://github.com/crowdin/crowdin-cli/commit/f9dc26537727e684f9dded92f9401cf76144840e))


### Features

* config params for generate command ([#670](https://github.com/crowdin/crowdin-cli/issues/670)) ([9c93fc7](https://github.com/crowdin/crowdin-cli/commit/9c93fc7f0e1ee276759d524acf7388eca70af38c))

# [3.15.0](https://github.com/crowdin/crowdin-cli/compare/3.14.0...3.15.0) (2023-10-25)


### Bug Fixes

* translations download without preserve hierarchy ([#643](https://github.com/crowdin/crowdin-cli/issues/643)) ([4099eea](https://github.com/crowdin/crowdin-cli/commit/4099eea6f5bc2a63bd1030d3670621af6f2297db))


### Features

* add file name to translation upload error message ([#639](https://github.com/crowdin/crowdin-cli/issues/639)) ([9246038](https://github.com/crowdin/crowdin-cli/commit/9246038c4f55cdf3c0d87c3645e67f7a2f4906ff))
* added support of passing labels to pre translate command ([#649](https://github.com/crowdin/crowdin-cli/issues/649)) ([619ffbe](https://github.com/crowdin/crowdin-cli/commit/619ffbef29f9219951c989d8250d7649c1b8345d))
* dryrun for bundle download ([#648](https://github.com/crowdin/crowdin-cli/issues/648)) ([201eb58](https://github.com/crowdin/crowdin-cli/commit/201eb581e29e71d1b214841b335c41e7462301ae))
* file and directory options for status command ([#646](https://github.com/crowdin/crowdin-cli/issues/646)) ([3c2f517](https://github.com/crowdin/crowdin-cli/commit/3c2f51798c25369133518ffd2e37b8fe05a6eef1))
* label command ([#661](https://github.com/crowdin/crowdin-cli/issues/661)) ([3da23ec](https://github.com/crowdin/crowdin-cli/commit/3da23ec6f32f3ee3ce15929eb2c0e1db93980935))
* replace file id with file path in task add command ([#641](https://github.com/crowdin/crowdin-cli/issues/641)) ([fdf9cec](https://github.com/crowdin/crowdin-cli/commit/fdf9cecb310d44f5a3cee849c8f9943b170e4452))
* retries for translations build ([#667](https://github.com/crowdin/crowdin-cli/issues/667)) ([2a59e03](https://github.com/crowdin/crowdin-cli/commit/2a59e034c82fc56b6a3d5a14004c98f4eecef8e3))


### Reverts

* square brackets fix ([#671](https://github.com/crowdin/crowdin-cli/issues/671)) ([40d18f7](https://github.com/crowdin/crowdin-cli/commit/40d18f799f1fdd1e4d16e4b3c4a4ddf5a2836d29))

# [3.14.0](https://github.com/crowdin/crowdin-cli/compare/3.13.0...3.14.0) (2023-09-08)


### Bug Fixes

* add api subpath to the base url ([#622](https://github.com/crowdin/crowdin-cli/issues/622)) ([f13915f](https://github.com/crowdin/crowdin-cli/commit/f13915f64d4b5b7bb8945f5d1f28e0e24cee7ed1))
* source downloading when source and dest have different base name ([#608](https://github.com/crowdin/crowdin-cli/issues/608)) ([60a760a](https://github.com/crowdin/crowdin-cli/commit/60a760a8e33b345ec2d4a2b53c983d850fe171c3))
* translation pattern creation on windows ([#604](https://github.com/crowdin/crowdin-cli/issues/604)) ([c4ad0af](https://github.com/crowdin/crowdin-cli/commit/c4ad0af7f3fc1f7f47dd1850c193c3b04f29d1fc))
* unix tests on windows ([#580](https://github.com/crowdin/crowdin-cli/issues/580)) ([9be90fc](https://github.com/crowdin/crowdin-cli/commit/9be90fcc750b486d03907dc5864c490d7632d0fa))


### Features

* add the 'export_quotes' support for JavaScript files ([#621](https://github.com/crowdin/crowdin-cli/issues/621)) ([e6c1b08](https://github.com/crowdin/crowdin-cli/commit/e6c1b0867ef0dfa9f03ff9a4ec89a2f1afddd17a))
* New command: distribution ([#593](https://github.com/crowdin/crowdin-cli/issues/593)) ([9312fe1](https://github.com/crowdin/crowdin-cli/commit/9312fe1b38a86fc6dccfdfb4e054433b673c3924))
* new command: screenshot ([#631](https://github.com/crowdin/crowdin-cli/issues/631)) ([c704029](https://github.com/crowdin/crowdin-cli/commit/c704029ac12c0e76b614d159f735c346e8b73422))
* reduce error severity for files being updated. ([#623](https://github.com/crowdin/crowdin-cli/issues/623)) ([6887f03](https://github.com/crowdin/crowdin-cli/commit/6887f039b504c15eba6c1650b02dcb37e79e1352))
* task add command - add '--include-pre-translated-strings-only' option ([#634](https://github.com/crowdin/crowdin-cli/issues/634)) ([0c45d27](https://github.com/crowdin/crowdin-cli/commit/0c45d272ce21a19d25c20cd143be980248a91677))

# [3.13.0](https://github.com/crowdin/crowdin-cli/compare/3.12.0...3.13.0) (2023-06-12)


### Bug Fixes

* .env load - pass the cause exception for later retrieval ([#591](https://github.com/crowdin/crowdin-cli/issues/591)) ([fd0033d](https://github.com/crowdin/crowdin-cli/commit/fd0033d547981bf1b7866c964589b2e4e84ccb7b))
* plain view for --keep-archive option ([#590](https://github.com/crowdin/crowdin-cli/issues/590)) ([7d33cb6](https://github.com/crowdin/crowdin-cli/commit/7d33cb65495fe6861ffce030f9ed31afd4c10bd8))


### Features

* Option to exclude some languages from the build ([#595](https://github.com/crowdin/crowdin-cli/issues/595)) ([325a014](https://github.com/crowdin/crowdin-cli/commit/325a01468783ab089a302b2ee22dc5d3f2285a29))

# [3.12.0](https://github.com/crowdin/crowdin-cli/compare/3.11.1...3.12.0) (2023-05-30)


### Bug Fixes

* **config:** discrepancies and indentation ([#584](https://github.com/crowdin/crowdin-cli/issues/584)) ([728dc9c](https://github.com/crowdin/crowdin-cli/commit/728dc9c2477647f8671a3b8ca51a01b0b7b9cb7e))


### Features

* improve CLI messages ([#582](https://github.com/crowdin/crowdin-cli/issues/582)) ([99595eb](https://github.com/crowdin/crowdin-cli/commit/99595eb2ed69bb7297c65fb38b26357f37e60196))
* New command: comment ([#588](https://github.com/crowdin/crowdin-cli/issues/588)) ([3aefca0](https://github.com/crowdin/crowdin-cli/commit/3aefca085382c6a16fd35a559b81471af5fea203))

## [3.11.1](https://github.com/crowdin/crowdin-cli/compare/3.11.0...3.11.1) (2023-05-16)


### Bug Fixes

* download multiple sources with the same destination ([#574](https://github.com/crowdin/crowdin-cli/issues/574)) ([6f68e2a](https://github.com/crowdin/crowdin-cli/commit/6f68e2ad8b24f385db20ba7d0175576751bc6f15))
* support double curly braces ([#572](https://github.com/crowdin/crowdin-cli/issues/572)) ([e3c20eb](https://github.com/crowdin/crowdin-cli/commit/e3c20eb27e7c33cf11c2a2c2821483c0a5acc9d3))

# [3.11.0](https://github.com/crowdin/crowdin-cli/compare/3.10.1...3.11.0) (2023-04-24)


### Bug Fixes

* download sources with double asterisk ([#538](https://github.com/crowdin/crowdin-cli/issues/538)) ([88ae567](https://github.com/crowdin/crowdin-cli/commit/88ae5673ad6589abca849fcfa0559f242c532cc8))
* handle upgrade subscription message ([#548](https://github.com/crowdin/crowdin-cli/issues/548)) ([59d0a84](https://github.com/crowdin/crowdin-cli/commit/59d0a841efa6d5447330e4f4b40efee308656238))
* ignore option with double asterisk ([#568](https://github.com/crowdin/crowdin-cli/issues/568)) ([276d106](https://github.com/crowdin/crowdin-cli/commit/276d10677cfb10f84602f740d569a3217ddd12f0))
* incorrect translation pattern on upload (windows) ([#544](https://github.com/crowdin/crowdin-cli/issues/544)) ([136ae16](https://github.com/crowdin/crowdin-cli/commit/136ae163f9f2a7e79e32d3e87af9b9b374c7123e))


### Features

* add bundle command support into cli ([#549](https://github.com/crowdin/crowdin-cli/issues/549)) ([d0f0be3](https://github.com/crowdin/crowdin-cli/commit/d0f0be3fbc22f6c658eee0ab97dbaea26390e4a5))
* add more file formats support for the 'targets' command ([#545](https://github.com/crowdin/crowdin-cli/issues/545)) ([6b2f6d5](https://github.com/crowdin/crowdin-cli/commit/6b2f6d5232090f84216a1c59a786dc6f65453e99))
* no preserve hierarchy for upload ([#541](https://github.com/crowdin/crowdin-cli/issues/541)) ([4a849a3](https://github.com/crowdin/crowdin-cli/commit/4a849a36c3e1b9dcb60db14bbb03a2e9e2978d01))

## [3.10.1]

### Fixed

- fix delete obsolete option ([#536](https://github.com/crowdin/crowdin-cli/pull/536))
- fix config file checker ([#532](https://github.com/crowdin/crowdin-cli/pull/532))
- fix download sources command ([#537](https://github.com/crowdin/crowdin-cli/pull/537))
- ignore content segmentation option when it's null ([#539](https://github.com/crowdin/crowdin-cli/pull/539))

## [3.10.0]

### Added

- feat: implement tasks management ([#522](https://github.com/crowdin/crowdin-cli/pull/522))

### Updated

- perf: load all project info per branch ([#515](https://github.com/crowdin/crowdin-cli/pull/515))
- ci: more automated publishing process ([#530](https://github.com/crowdin/crowdin-cli/pull/530))

## [3.9.3]

### Fixed

- Fix node-fetch issue (2) ([#527](https://github.com/crowdin/crowdin-cli/pull/527))

## [3.9.2]

### Added

- Add the `--keep-archive` option for the download translations command ([#520](https://github.com/crowdin/crowdin-cli/pull/520))
- Helper script for Windows shell environments ([#521](https://github.com/crowdin/crowdin-cli/pull/521))

### Updated

- More tests for better coverage ([#509](https://github.com/crowdin/crowdin-cli/pull/509))
- Minor cleanup ([#511](https://github.com/crowdin/crowdin-cli/pull/511))
- Use GH Actions instead of Azure Pipelines and prepare CI to run Unit tests on Windows ([#512](https://github.com/crowdin/crowdin-cli/pull/512))
- Ignore version check for -h,-v and crowdin command w/o args ([#516](https://github.com/crowdin/crowdin-cli/pull/516))
- Handle empty files upload ([#517](https://github.com/crowdin/crowdin-cli/pull/517))

### Fixed

- Fix node-fetch issue ([#524](https://github.com/crowdin/crowdin-cli/pull/524))

## [3.9.1]

### Updated

- Corrects misspellings ([#499](https://github.com/crowdin/crowdin-cli/pull/499))
- Updating test coverage ([#500](https://github.com/crowdin/crowdin-cli/pull/500))
- Increase test coverage ([#503](https://github.com/crowdin/crowdin-cli/pull/503))

### Fixed

- Fix organization domain extracting from base_url ([#498](https://github.com/crowdin/crowdin-cli/pull/498))

## [3.9.0]

### Added

- Add downloading multiple specified languages ([#493](https://github.com/crowdin/crowdin-cli/pull/493))
- Add '--dryrun' mode to the 'download sources' command ([#485](https://github.com/crowdin/crowdin-cli/pull/485))
- Add the `export_string_that_passed_workflow` export option support ([#487](https://github.com/crowdin/crowdin-cli/pull/487))
- Add Unit tests for `StatusAction.java` ([#494](https://github.com/crowdin/crowdin-cli/pull/494))

### Updated

- Improve async progress status checking for some commands ([#478](https://github.com/crowdin/crowdin-cli/pull/478))
- Make lint throw error with no config file ([#483](https://github.com/crowdin/crowdin-cli/pull/483))

### Fixed

- Fixed regex to work correctly for Windows machines ([#484](https://github.com/crowdin/crowdin-cli/pull/484))

## [3.8.1]

### Fixed

- Fix infinite build progress check in case of the build was failed ([#476](https://github.com/crowdin/crowdin-cli/pull/476))

## [3.8.0]

### Added

- Download reviewed sources command ([#471](https://github.com/crowdin/crowdin-cli/pull/471))
- `--fail-if-incomplete` option for status commands ([#466](https://github.com/crowdin/crowdin-cli/pull/466))
- `branch` parameter support for Pseudo-Localization download ([#472](https://github.com/crowdin/crowdin-cli/pull/472))

## [3.7.10]

### Added

- `import_translations` option support for spreadsheet files ([#463](https://github.com/crowdin/crowdin-cli/pull/463))

### Updated

- Improved error handling for the `pre-translate` command ([#461](https://github.com/crowdin/crowdin-cli/pull/461))

## [3.7.9]

### Updated

- Support language ID in list languages command ([#454](https://github.com/crowdin/crowdin-cli/pull/454))
- Update jDeploy ([#437](https://github.com/crowdin/crowdin-cli/pull/437))
- Dependencies update ([#442](https://github.com/crowdin/crowdin-cli/pull/442))

## [3.7.8]

### Updated

- Update jDeploy to 2.0.11 ([#426](https://github.com/crowdin/crowdin-cli/pull/426))
- Bump shelljs from 0.8.4 to 0.8.5 ([#424](https://github.com/crowdin/crowdin-cli/pull/424))

### Fixed

- Fix relative base paths ('.', '..') ([#432](https://github.com/crowdin/crowdin-cli/pull/432))
- Fix 'download sources' command on Windows ([#433](https://github.com/crowdin/crowdin-cli/pull/433))

## [3.7.7]

### Updated

- Update log4j to 2.17.1 ([#421](https://github.com/crowdin/crowdin-cli/pull/421))

### Fixed

- Fix installation and uninstall scripts ([#422](https://github.com/crowdin/crowdin-cli/pull/422))

## [3.7.6]

### Updated

- Update TM and Glossary uploads: '--language' is required for creating new instances ([#419](https://github.com/crowdin/crowdin-cli/pull/419))

## [3.7.5]

### Updated

- Update gradle to 7.3.1 ([#414](https://github.com/crowdin/crowdin-cli/pull/414))

### Fixed

- Fix regex building from path on Windows ([#417](https://github.com/crowdin/crowdin-cli/pull/417))

## [3.7.4]

### Updated

- Update log4j to 2.16.0 ([#413](https://github.com/crowdin/crowdin-cli/pull/413))

## [3.7.3]

### Updated

- Update log4j to 2.15.0 ([#410](https://github.com/crowdin/crowdin-cli/pull/410))

### Fixed

- Fix 'streamIsEmpty' error ([#409](https://github.com/crowdin/crowdin-cli/pull/409))

## [3.7.2]

### Updated

- Add check if an archive is empty and add a message when there are no files to the 'download' command ([#406](https://github.com/crowdin/crowdin-cli/pull/406))
- Improve timing for checking building translations ([#406](https://github.com/crowdin/crowdin-cli/pull/406))

### Fixed

- Fix '%original_path%' placeholder for downloading ([#406](https://github.com/crowdin/crowdin-cli/pull/406))

## [3.7.1]

### Added
- Add 'croql' parameter to 'string list' ([#401](https://github.com/crowdin/crowdin-cli/pull/401))

### Fixed

- Fix selecting source files with 'dest' param for 'download sources', 'dryrun translations' and 'download' commands ([#399](https://github.com/crowdin/crowdin-cli/pull/399))
- Little fix for 'generate' command ([#400](https://github.com/crowdin/crowdin-cli/pull/400))

## [3.7.0]

### Added

- Add new 'branch' subcommands ([#393](https://github.com/crowdin/crowdin-cli/pull/393))
- Add 'custom_segmentation' field support in config ([#389](https://github.com/crowdin/crowdin-cli/pull/389))
- Add '--branch' param for 'string list' command ([#389](https://github.com/crowdin/crowdin-cli/pull/389))

### Updated

- Improve '--delete-obsolete' logic ([#394](https://github.com/crowdin/crowdin-cli/pull/394))
- Remove requirement for 'files' block for some commands ([#393](https://github.com/crowdin/crowdin-cli/pull/393))

### Fixed

- Fix showing New version banner with '--plain' param ([#389](https://github.com/crowdin/crowdin-cli/pull/389))
- Fix message in authorizing via browser ([#389](https://github.com/crowdin/crowdin-cli/pull/389))
- Fix 'dest' ([#396](https://github.com/crowdin/crowdin-cli/pull/396))
- Fix exception handling at uploading file to storage in 'upload source' action ([#389](https://github.com/crowdin/crowdin-cli/pull/389))

## [3.6.5]

### Added

- Add '--branch' option for 'status' commands ([#374](https://github.com/crowdin/crowdin-cli/pull/374))
- Add '--delete-obsolete' option to 'upload sources' command ([#374](https://github.com/crowdin/crowdin-cli/pull/374))
- Add '--label' option to 'string add' and 'string edit' commands ([#384](https://github.com/crowdin/crowdin-cli/pull/384))

### Fixed

- Fix uploading XLSX files ([#377](https://github.com/crowdin/crowdin-cli/pull/377))
- Fix not showing all omitted files and improve building export patterns ([#378](https://github.com/crowdin/crowdin-cli/pull/378))

## [3.6.4]

### Updated

- Update Crowdin API client to 1.3.10 ([#380](https://github.com/crowdin/crowdin-cli/pull/380))

## [3.6.3]

### Updated

- Update subdependencies and code for Gradle 7.1 ([#371](https://github.com/crowdin/crowdin-cli/pull/371))
- Update Crowdin API client to 1.3.9 ([#375](https://github.com/crowdin/crowdin-cli/pull/375))

## [3.6.2]

### Added

- Add lazy initialization for dotenv code and error handling for duplicate environment variables ([#363](https://github.com/crowdin/crowdin-cli/pull/363))

### Updated

- Improve 'dest' parameter - add new placeholders ([#363](https://github.com/crowdin/crowdin-cli/pull/363))

## [3.6.1]

### Updated

- 'crowdin download' command improvements ([#358](https://github.com/crowdin/crowdin-cli/pull/358))
- AUR package: remove gradle dependency usage ([#359](https://github.com/crowdin/crowdin-cli/pull/359))

## [3.6.0]

### Added

- 'crowdin pre-translate' command ([#354](https://github.com/crowdin/crowdin-cli/pull/354))
- 'crowdin list languages' command ([#354](https://github.com/crowdin/crowdin-cli/pull/354))
- '--dest' parameter support as a command config option ([#354](https://github.com/crowdin/crowdin-cli/pull/354))

### Fixed

- Fix error type selection for invalid CSV scheme ([#354](https://github.com/crowdin/crowdin-cli/pull/354))

## [3.5.5]

### Fixed

- Fix for searching files with a plus symbol in a name ([#350](https://github.com/crowdin/crowdin-cli/pull/350))

## [3.5.4]

### Added

- Add '--[no-]translate-hidden' parameter to 'upload translations' command ([#344](https://github.com/crowdin/crowdin-cli/pull/344))
- Add '%file_name%' placeholder for 'dest' parameter ([#344](https://github.com/crowdin/crowdin-cli/pull/344))
- Add support for downloading file groups with 'dest' parameter ([#344](https://github.com/crowdin/crowdin-cli/pull/344))
- Add 'branch exists' message to 'upload' command ([#344](https://github.com/crowdin/crowdin-cli/pull/344))

### Updated

- Upload file as spreadsheet if 'dest' parameter has .csv extension ([#344](https://github.com/crowdin/crowdin-cli/pull/344))

### Fixed

- Fix config file missing message ([#344](https://github.com/crowdin/crowdin-cli/pull/344))
- Fix upload sources for Windows ([#344](https://github.com/crowdin/crowdin-cli/pull/344))

## [3.5.3]

### Added

- Add '--all' option to download translations without local sources ([#338](https://github.com/crowdin/crowdin-cli/pull/338))
- Add '--branch' option for 'download targets' ([#338](https://github.com/crowdin/crowdin-cli/pull/338))

### Updated

- Refactor error handlers and add error handler for 'upload translations' ([#338](https://github.com/crowdin/crowdin-cli/pull/338))
- Upgrade picocli version ([#338](https://github.com/crowdin/crowdin-cli/pull/338))

### Fixed

- Fix Language Mapping for 'download targets' ([#338](https://github.com/crowdin/crowdin-cli/pull/338))
- Fix verbose message for 'glossary list' ([#338](https://github.com/crowdin/crowdin-cli/pull/338))
- Fix 'list translations' - add accounting for excluded languages ([#338](https://github.com/crowdin/crowdin-cli/pull/338))

## [3.5.2]

### Added

- `.env` support ([#337](https://github.com/crowdin/crowdin-cli/pull/337))

## [3.5.1]

### Added

- Ability to exclude target languages for source files ([#331](https://github.com/crowdin/crowdin-cli/pull/331))
- Ability to ignore hidden files during sources upload ([#331](https://github.com/crowdin/crowdin-cli/pull/331))

### Fixed

- Fix 'glossary list --verbose' for non-managers ([#331](https://github.com/crowdin/crowdin-cli/pull/331))
- Fix 'download targets' for enterprise ([#331](https://github.com/crowdin/crowdin-cli/pull/331))
- Fix one message and add handler to 'add source' request ([#331](https://github.com/crowdin/crowdin-cli/pull/331))

## [3.5.0]

### Added

- `crowdin download sources` command ([#327](https://github.com/crowdin/crowdin-cli/pull/327))
- Labels support for `crowdin upload sources` command ([#327](https://github.com/crowdin/crowdin-cli/pull/327))
- Ability to configure export options for each file group ([#327](https://github.com/crowdin/crowdin-cli/pull/327))
- Using 'identifier' property in `crowdin string` commands ([#327](https://github.com/crowdin/crowdin-cli/pull/327))

### Updated

- Delete 'language_mapping' field from default configuration file ([#327](https://github.com/crowdin/crowdin-cli/pull/327))

### Fixed

- Fix messages for 'lint' command ([#327](https://github.com/crowdin/crowdin-cli/pull/327))

## [3.4.1] - 2020-11-16

### Updated

- Do not return exit code 1 if translation files are missing ([#325](https://github.com/crowdin/crowdin-cli/pull/325))

## [3.4.0] - 2020-11-09

### Added

- Ability to download translation from Crowdin to the specified target file (`crowdin download targets`) [Read more](https://github.com/crowdin/crowdin-cli/wiki/Download-translation-from-Crowdin-to-the-specified-target-file) ([#316](https://github.com/crowdin/crowdin-cli/pull/316))
- Pseudo-localization downloading (`crowdin download --pseudo`) [Read more](https://github.com/crowdin/crowdin-cli/wiki/Pseudo-localization-download) ([#316](https://github.com/crowdin/crowdin-cli/pull/316))

## [3.3.0] - 2020-09-28

### Added

- Glossary management. For more details - `crowdin glossary -h` ([#304](https://github.com/crowdin/crowdin-cli/pull/304))
- Translation memory management. For more details - `crowdin tm -h` ([#304](https://github.com/crowdin/crowdin-cli/pull/304))

### Updated

- Return non-zero code when errors presented in `upload` command ([#304](https://github.com/crowdin/crowdin-cli/pull/304/commits/2faae71c0102caa2c8bb6b64c2cc3f6ae405bb99))
- Update how CLI gets a list of project languages and in-context language ([#304](https://github.com/crowdin/crowdin-cli/pull/304/commits/8e3f8d0e6fbb1258ee942d5f81fa9eb4b8e0d86b))

### Fixed

- Fix Proxy ([#304](https://github.com/crowdin/crowdin-cli/pull/304))
- Fix `init` command to accept path formats on Windows ([#305](https://github.com/crowdin/crowdin-cli/pull/305))

## [3.2.2] - 2020-09-01

### Added
- Colors support ([#301](https://github.com/crowdin/crowdin-cli/pull/301))
- Add new 'crowdin list branches' command ([#300](https://github.com/crowdin/crowdin-cli/pull/300))
- Add checking for relative paths in translation patterns ([#296](https://github.com/crowdin/crowdin-cli/pull/296))
- Add autocomplete script to artifacts ([#298](https://github.com/crowdin/crowdin-cli/pull/298))

### Updated
- Improve 'crowdin init' ([#297](https://github.com/crowdin/crowdin-cli/pull/297))
- Improve searching for multilanguage csv translation files ([#299](https://github.com/crowdin/crowdin-cli/pull/299))
- Refactoring ([#301](https://github.com/crowdin/crowdin-cli/pull/301))

### Fixed
- Fix init command to accept path formats on Windows ([#305](https://github.com/crowdin/crowdin-cli/pull/305))

## [3.2.1] - 2020-07-24
- Added: Browser authorization for `init` command
- Added: Static analysis tools Spotbugs, Checkstyle
- Updated: Bump Gradle version
- Updated: Improve `--plain` mode for directories
- Updated: Improve new version message and change borders
- Fixed: Bug with in-Context language in the 'download' command for '-l' option
- Fixed: Bug with language placeholders for fileBeans with scheme

## [3.2.0] - 2020-07-08
- Added: Strings management functionality
- Added: Introduce a plain mode for usage in scripts
- Added: Install script: install an uninstaller
- Updated: Change help messages color scheme
- Updated: Warning emoji to one message and remove the suffix 'v3' from the doc link
- Fixed: Bug with intersecting sources
- Fixed: Translations upload with `dest` parameter
- Fixed: Fix bug with empty sources for `upload translations`

## [3.1.15] - 2020-06-04
- Updated: Update params for building translations request

## [3.1.14] - 2020-06-01
- Added: `status` command
- Added: Restrictions for 'upload translations' and 'download' commands
- Updated: Remove option and parameter for request `--import-duplicates`
- Updated: Installation scripts improvements
- Updated: Use Picocli version 4.3.2
- Updated: Better `project_id` validation
- Updated: Change approving for some options
- Fixed: Fix possible bug with a large project with many files/dirs
- Fixed: `ClassCastException` error

## [3.1.13] - 2020-05-19
- Added: `--skip-untranslated-strings` option for `download` command
- Added: `--skip-untranslated-files` option for `download` command
- Added: `--export-only-approved` option for `download` command
- Fixed: Output fixes

## [3.1.12] - 2020-05-12
- Added: `content_segmentation` option
- Added: Error emoji for exceptions in threads
- Updated: Use new Java API Client
- Updated: Separate logic and picocli ui
- Updated: A lot of refactoring and Unit tests
- Updated: Update picocli version
- Updated: Improve `--debug` (now it works for threads)
- Fixed: Fix for windows
- Fixed: Performance bug: remove ignore duplicates

## [3.1.11] - 2020-04-10
+ Updated: Improve tree output
+ Updated: Refactoring and tests
+ Fixed: Fix uploading problem for a big amount of files
+ Fixed: Help message for 'list'

## [3.1.10] - 2020-04-03
+ Added: Emoji for warnings/errors
+ Added: Handle 'Unauthorized' response
+ Added: Specific language support for `--dryrun`
+ Updated: Huge code refactoring and optimization
+ Updated: Change `--dryrun` output
+ Updated: Check branch existence before `--dryrun`
+ Fixed: Correct message about missing identity file
+ Fixed: Correct error messages about params

## [3.1.9] - 2020-03-19
+ Added: Support language mapping from server
+ Added: Set proxy properties from system environment
+ Updated: Return to old 'language_mapping' with crowdin codes
+ Fixed: Fix config options and write tests for PropertiesBeanBuilder
+ Fixed: Fix 'upload translations' for multilingual files

## [3.1.8] - 2020-03-16
+ Added: Newline for new version message
+ Added: Emojis to some messages
+ Updated: Set `escapeSpecialCharacters` by default to '1' for '*.properties' files
+ Updated: API - fix for 5xx responses
+ Updated: Set defaults for identity file
+ Fixed: Double asterisks with a slash at the start
+ Fixed: Return correct exit code

## [3.1.7] - 2020-03-11
+ Updated: Ignore directories using double-asterisk pattern
+ Updated: Update for --no-auto-update option of 'upload sources'
+ Fixed: CLI hanging trying to process non-existing directory
+ Fixed: Fix options for translations upload
+ Fixed: Fix for nonexistent path and little FileHelper refactoring
+ Fixed: `--identity` parameter processing
+ Fixed: Unexpected NPE while trying to download project

## [3.1.6] - 2020-03-09
+ Updated: texts update after review

## [3.1.5] - 2020-03-04
+ Updated: do not upload in-context language with 'upload translations'
+ Updated: allow base path to be relative to home directory

## [3.1.4] - 2020-03-04
+ Added: `escape_special_characters` option support for .properties file
+ Added: notification about new version
+ Updated: set default value for `escape_quotes` to 3
+ Updated: set default values for the configuration file to a list of `crowdin.yml` and `crowdin.yaml`
+ Updated: better error messages for base path

## [3.1.3] - 2020-02-27
+ Added: Bash/Zsh commands completion
+ Updated: set threads count to 4
+ Updated: improve files list output for `download` command
+ Updated: move descriptions and messages to resource bundle
+ Updated: help screens improvement

## [3.1.2] - 2020-02-19
+ Added: add message about wrong organization
+ Added: add User-Agent header
+ Updated: `escape_quotes` validation
+ Updated: make `--source` and `--translation` optional for params
+ Updated: params now can overwrite config
+ Updated: refactor gathering information about project and add message about wrong organization
+ Fixed: fix reuploading to branches
+ Fixed: fixes to config checking

## [3.1.1] - 2020-02-14
+ Added: add progress to show while building translations
+ Added: add `--dryrun` option to translations upload
+ Updated: improve `init` command
+ Fixed: fix branches - Now files can be in branches root

## [3.1.0] - 2020-02-11
+ Added: use picocli library for commands
+ Added: help messages color highlight
+ Added: 'base_url' validation and default value
+ Updated: texts on help screens
+ Fixed: high CPU usage on translation upload
+ Fixed: a lot of minor fixes and refactoring

## [3.0.7] - 2020-02-05
+ Updated: Change api use for settings

## [3.0.6] - 2020-01-27
+ Fix exportPattern with locale_with_underscore, android_code, osx_code
+ Don't pass escapeQuotes if it is not specified
+ Upload sources refactoring

## [3.0.5] - 2020-01-03
+ Updated: increase Pagination util limit
+ Updated: removed 'force' parameter for the 'Build Project Translation' api method
+ Fixed: in-Context support
+ Updated: refactoring: making Commands a little bit smaller
+ Fixed: directories API
+ Updated: refactored initialize-method
+ Updated: help-text for upload
+ Fixed: general help (drop redundant option, showing the correct message)
+ Updated: refactor run()
+ Fixed: fix escape_quotes
+ Updated: show relative path in messages in upload source
+ Updated: change createRevision to updateFile

## [3.0.4] - 2019-12-18
+ Fixed: language placeholders for ignore pattern
+ Updated: Unit-tests and CI/CD

## [3.0.3] - 2019-12-03
+ update config options (api_key -> api_token, project_identifier -> project_id)
+ fix: fixed list project command with specified branch
+ fix: fixed error message when project id is not specified
+ fix: added missing checkboxes

## [3.0.2] - 2019-11-26
+ Fixed: problem writing to a configuration file
+ Fixed: upload sources/translations on a root dir level 
+ Fixed: Fix language codes

## [3.0.1] - 2019-11-21
+ Increased performance in 6-7 times (multithreading)
+ Fixed: translations upload with `translation_replace` option
+ Fixed: sources upload with `preserve_hierarchy` option
+ Fixed: translations upload with `preserve_hierarchy` option
+ Fixed: CLI crash in the absence of source file on the Crowdin side
+ Fixed: Wrong files structure after upload for complex file trees
+ Fixed: Upload sources into branch

## [3.0.0] - 2019-08-16
+ API v2 Support
