export interface CIWorkflowOptions {
  packageName: string;
  nodeVersion: string;
  branches: string[];
  timeoutMinutes: number;
  retentionDays: number;
  packageManager: 'npm' | 'pnpm' | 'yarn';
  /** The npm file found in the project, or null for a static site. */
  npmFile?: 'npm-shrinkwrap.json' | 'package-lock.json' | 'package.json' | null;
}
