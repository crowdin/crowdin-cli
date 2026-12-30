import AiPromptCommand from './commands/ai-prompt/AiPromptCommand.ts';
import AppCommand from './commands/app/AppCommand.ts';
import AutoTranslateCommand from './commands/auto-translate/AutoTranslateCommand.ts';
import BranchCommand from './commands/branch/BranchCommand.ts';
import BundleCommand from './commands/bundle/BundleCommand.ts';
import CommentCommand from './commands/comment/CommentCommand.ts';
import ConfigCommand from './commands/config/ConfigCommand.ts';
import ContextCommand from './commands/context/ContextCommand.ts';
import DistributionCommand from './commands/distribution/DistributionCommand.ts';
import DownloadCommand from './commands/download/DownloadCommand.ts';
import FileCommand from './commands/file/FileCommand.ts';
import GlossaryCommand from './commands/glossary/GlossaryCommand.ts';
import InitCommand from './commands/init/InitCommand.ts';
import LabelCommand from './commands/label/LabelCommand.ts';
import LanguageCommand from './commands/language/LanguageCommand.ts';
import LoginCommand from './commands/login/LoginCommand.ts';
import ProjectCommand from './commands/project/ProjectCommand.ts';
import ScreenshotCommand from './commands/screenshot/ScreenshotCommand.ts';
import StatusCommand from './commands/status/StatusCommand.ts';
import StringCommand from './commands/string/StringCommand.ts';
import StyleGuideCommand from './commands/style-guide/StyleGuideCommand.ts';
import TaskCommand from './commands/task/TaskCommand.ts';
import TmCommand from './commands/tm/TmCommand.ts';
import UploadCommand from './commands/upload/UploadCommand.ts';
import { createGetConfig } from './di/config.ts';
import { createGetOutput } from './di/output.ts';
import {
  createGetAiService,
  createGetApiClient,
  createGetAppService,
  createGetBranchService,
  createGetBundleService,
  createGetCommentService,
  createGetDirectoryService,
  createGetDistributionService,
  createGetFileService,
  createGetGlossaryService,
  createGetLabelService,
  createGetLanguageService,
  createGetProgressService,
  createGetProjectService,
  createGetScreenshotService,
  createGetStorageService,
  createGetStringService,
  createGetStyleGuideService,
  createGetTaskService,
  createGetTmService,
  createGetTranslationService,
} from './di/services.ts';
import type { CommandDef } from './types.ts';

const getOutput = createGetOutput();
const { getConfig, getProjectConfig, tryGetConfig } = createGetConfig(getOutput);
// The API client needs credentials only, so it takes plain getConfig — that keeps project_id out of
// the requirements for glossary/tm. The project service takes it too: `project list` and `project add`
// run without a project. Everything else project-scoped takes getProjectConfig, which is where the
// project_id requirement lives.
const getApiClient = createGetApiClient(getConfig);
const getCommentService = createGetCommentService(getApiClient, getProjectConfig);
const getAppService = createGetAppService(getApiClient);
const getBundleService = createGetBundleService(getApiClient, getProjectConfig);
const getDistributionService = createGetDistributionService(getApiClient, getProjectConfig);
const getProjectService = createGetProjectService(getApiClient, getOutput, getConfig);
const getScreenshotService = createGetScreenshotService(getApiClient, getProjectConfig);
const getStorageService = createGetStorageService(getApiClient);
const getStringService = createGetStringService(getApiClient, getProjectConfig);
const getTaskService = createGetTaskService(getApiClient, getProjectConfig);
const getBranchService = createGetBranchService(getApiClient, getProjectConfig);
const getDirectoryService = createGetDirectoryService(getApiClient, getProjectConfig);
const getFileService = createGetFileService(getApiClient, getOutput, getProjectConfig);
const getLabelService = createGetLabelService(getApiClient, getProjectConfig);
const getProgressService = createGetProgressService(getApiClient, getOutput, getProjectConfig);
const getTranslationService = createGetTranslationService(getApiClient, getOutput, getProjectConfig);
// Supported languages are project-independent, so this client is built from the unchecked config:
// `language list --all` must not inherit the project_id requirement its command declares for the
// project-scoped listing. A missing token still fails in createGetApiClient.
const getLanguageService = createGetLanguageService(createGetApiClient(tryGetConfig));
const getTmService = createGetTmService(getApiClient, getOutput);
const getGlossaryService = createGetGlossaryService(getApiClient, getOutput);
const getStyleGuideService = createGetStyleGuideService(getApiClient);
const getAiService = createGetAiService(getApiClient);

const commentCommand = new CommentCommand(getOutput, getCommentService);
const appCommand = new AppCommand(getOutput, getAppService);
const bundleCommand = new BundleCommand(getOutput, getBundleService, getProjectConfig, getLabelService);
const screenshotCommand = new ScreenshotCommand(
  getOutput,
  getScreenshotService,
  getStorageService,
  getBranchService,
  getDirectoryService,
  getFileService,
  getLabelService,
);
const initCommand = new InitCommand(getOutput);
const loginCommand = new LoginCommand(getOutput);
const configCommand = new ConfigCommand(getProjectConfig, getOutput, getProjectService, getLanguageService);
const downloadCommand = new DownloadCommand(
  getProjectConfig,
  getOutput,
  getProjectService,
  getBranchService,
  getFileService,
  getTranslationService,
);
const distributionCommand = new DistributionCommand(getOutput, getDistributionService);
const fileCommand = new FileCommand(
  getProjectConfig,
  getOutput,
  getProjectService,
  getStorageService,
  getDirectoryService,
  getFileService,
  getLabelService,
  getBranchService,
  getTranslationService,
  getStringService,
);
const branchCommand = new BranchCommand(getOutput, getProjectService, getBranchService);
const autoTranslateCommand = new AutoTranslateCommand(
  getOutput,
  getProjectService,
  getBranchService,
  getFileService,
  getLabelService,
  getTranslationService,
);
const labelCommand = new LabelCommand(getOutput, getLabelService);
const languageCommand = new LanguageCommand(getOutput, getProjectService, getLanguageService, tryGetConfig);
const projectCommand = new ProjectCommand(getOutput, getProjectService);
const statusCommand = new StatusCommand(
  getOutput,
  getProjectService,
  getBranchService,
  getDirectoryService,
  getFileService,
  getProgressService,
);
const stringCommand = new StringCommand(
  getOutput,
  getProjectService,
  getStringService,
  getBranchService,
  getDirectoryService,
  getFileService,
  getLabelService,
);
const taskCommand = new TaskCommand(
  getOutput,
  getTaskService,
  getApiClient,
  getBranchService,
  getFileService,
  getLabelService,
);
const tmCommand = new TmCommand(getOutput, getTmService, getStorageService, getApiClient, getProjectConfig);
const glossaryCommand = new GlossaryCommand(
  getOutput,
  getGlossaryService,
  getStorageService,
  getApiClient,
  getProjectConfig,
);
const styleGuideCommand = new StyleGuideCommand(getOutput, getStyleGuideService, getStorageService, getProjectConfig);
const aiPromptCommand = new AiPromptCommand(getOutput, getAiService, getProjectConfig);
const contextCommand = new ContextCommand(
  getOutput,
  getProjectService,
  getStringService,
  getBranchService,
  getFileService,
  getLabelService,
);
const uploadCommand = new UploadCommand(
  getProjectConfig,
  getOutput,
  getProjectService,
  getStorageService,
  getBranchService,
  getDirectoryService,
  getFileService,
  getLabelService,
  getTranslationService,
  getStringService,
);

export const commands: CommandDef[] = [
  uploadCommand.getDefinition(),
  downloadCommand.getDefinition(),
  initCommand.getDefinition(),
  loginCommand.getDefinition(),
  statusCommand.getDefinition(),
  autoTranslateCommand.getDefinition(),
  stringCommand.getDefinition(),
  glossaryCommand.getDefinition(),
  tmCommand.getDefinition(),
  styleGuideCommand.getDefinition(),
  aiPromptCommand.getDefinition(),
  taskCommand.getDefinition(),
  bundleCommand.getDefinition(),
  branchCommand.getDefinition(),
  commentCommand.getDefinition(),
  distributionCommand.getDefinition(),
  screenshotCommand.getDefinition(),
  labelCommand.getDefinition(),
  fileCommand.getDefinition(),
  languageCommand.getDefinition(),
  configCommand.getDefinition(),
  projectCommand.getDefinition(),
  appCommand.getDefinition(),
  contextCommand.getDefinition(),
];
