import type { Client, ProjectsGroupsModel } from '@crowdin/crowdin-api-client';
import InvalidConfigurationError from '@/lib/config/errors/InvalidConfigurationError.ts';
import { toCliError } from '../errors/toCliError.ts';
import type { Output } from '../output.ts';
import { withSpinner } from '../utils/withSpinner.ts';

/**
 * What `project add` sends. `identifier` is omitted deliberately — the API derives it from the
 * name.
 */
export type CreateProjectPayload =
  ProjectsGroupsModel.CreateProjectEnterpriseRequest | Omit<ProjectsGroupsModel.CreateProjectRequest, 'identifier'>;

export class ProjectService {
  constructor(
    private apiClient: Client,
    private output: Output,
    private projectId: number | undefined,
  ) {}

  isEnterprise(): boolean {
    return Boolean(this.apiClient.organization);
  }

  async addProject(
    data: CreateProjectPayload,
  ): Promise<ProjectsGroupsModel.Project | ProjectsGroupsModel.ProjectSettings> {
    try {
      // The cast covers the omitted `identifier`, which the client types as required.
      const request = data as ProjectsGroupsModel.CreateProjectRequest;
      return (await this.apiClient.projectsGroupsApi.addProject(request)).data;
    } catch (error) {
      throw toCliError(error, 'Failed to add project');
    }
  }

  async loadProject(): Promise<ProjectsGroupsModel.Project | ProjectsGroupsModel.ProjectSettings> {
    const { projectId } = this;

    if (projectId === undefined) {
      throw new InvalidConfigurationError("Required option 'project_id' is missing");
    }

    const response = await withSpinner(
      this.output,
      'project',
      { start: 'Fetching project info', stop: 'Project info fetched', fail: 'Failed to fetch project info' },
      () => this.apiClient.projectsGroupsApi.getProject(projectId),
    );

    return response.data;
  }

  async loadProjects(
    hasManagerAccess: boolean,
  ): Promise<(ProjectsGroupsModel.Project | ProjectsGroupsModel.ProjectSettings)[]> {
    const response = await withSpinner(
      this.output,
      'projects',
      { start: 'Fetching projects', stop: 'Projects fetched', fail: 'Failed to fetch projects' },
      () => this.apiClient.projectsGroupsApi.withFetchAll().listProjects({ hasManagerAccess: +hasManagerAccess }),
    );

    return response.data.map((entry) => entry.data);
  }
}
