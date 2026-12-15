import { access } from 'node:fs/promises';
import { join } from 'node:path';
import { getVersion } from '../version.js';
import type { CIWorkflowOptions } from './types.js';

export function generateGitHubActionsWorkflow(options: CIWorkflowOptions): string {
  const {
    packageName,
    nodeVersion,
    branches,
    timeoutMinutes,
    retentionDays,
    packageManager,
    npmFile = 'package-lock.json',
  } = options;

  const branchList = branches.map((b) => `'${b}'`).join(', ');

  const lockfile = packageManager === 'npm'
    ? (npmFile === 'package.json' ? null : npmFile)
    : getLockfilePattern(packageManager);
  const nodeCache = lockfile ? `
          cache: '${packageManager}'
          cache-dependency-path: '${lockfile}'` : '';
  const cachePackage = packageName === 'sniff-qa' ? `sniff-qa@${getVersion()}` : packageName;
  const lockHash = lockfile ? `-\${{ hashFiles('${lockfile}') }}` : '';
  const installCommand = lockfile ? getInstallCommand(packageManager) : 'npm install';
  const installStep = lockfile || npmFile ? `

      - name: Install dependencies
        run: ${installCommand}` : '';

  let pnpmSetupStep = '';
  if (packageManager === 'pnpm') {
    pnpmSetupStep = `
      - name: Setup pnpm
        uses: pnpm/action-setup@v4`;
  }

  return `name: Sniff QA

on:
  push:
    branches: [${branchList}]
  pull_request:
    branches: [${branchList}]

jobs:
  sniff:
    runs-on: ubuntu-latest
    timeout-minutes: ${timeoutMinutes}

    steps:
      - name: Checkout
        uses: actions/checkout@v4
${pnpmSetupStep}
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '${nodeVersion}'${nodeCache}${installStep}

      - name: Cache Playwright browsers and the sniff browser engine
        id: playwright-cache
        uses: actions/cache@v4
        with:
          path: |
            ~/.cache/ms-playwright
            ~/.cache/sniff-qa
          key: \${{ runner.os }}-playwright-${cachePackage}${lockHash}

      # sniff install downloads the Playwright build sniff uses, so the browser
      # matches it. \`npx playwright install\` could fetch a different version.
      - name: Install the browser engine and Chromium (cache miss)
        if: steps.playwright-cache.outputs.cache-hit != 'true'
        run: npx ${packageName} install --with-deps chromium

      - name: Install browser system dependencies (cache hit)
        if: steps.playwright-cache.outputs.cache-hit == 'true'
        run: npx ${packageName} install --deps-only chromium

      # sniff walks a running app. With no app running it only reads your
      # source, so start the app first. Uncomment and adapt this step:
      # - name: Start the app
      #   run: |
      #     npm run build
      #     npm start &
      #     for i in $(seq 1 60); do curl -sf http://localhost:3000 > /dev/null && break; sleep 2; done
      #
      # Then walk it: add --url to the step below, for example
      #   run: npx ${packageName} --ci --url http://localhost:3000 --report
      - name: Run Sniff QA
        run: npx ${packageName} --ci --format html,json,junit
        env:
          CI: true

      - name: Upload Sniff reports
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: sniff-reports
          path: |
            .sniff/reports/
            sniff-reports/
          retention-days: ${retentionDays}
`;
}

function getInstallCommand(pm: CIWorkflowOptions['packageManager']): string {
  switch (pm) {
    case 'pnpm':
      return 'pnpm install';
    case 'yarn':
      return 'yarn install --frozen-lockfile';
    case 'npm':
    default:
      return 'npm ci';
  }
}

function getLockfilePattern(pm: 'pnpm' | 'yarn'): string {
  return pm === 'pnpm' ? 'pnpm-lock.yaml' : 'yarn.lock';
}

export async function detectPackageManager(
  rootDir: string,
): Promise<'npm' | 'pnpm' | 'yarn'> {
  for (const pm of ['pnpm', 'yarn'] as const) {
    try {
      await access(join(rootDir, getLockfilePattern(pm)));
      return pm;
    } catch {
      // No lockfile for this package manager.
    }
  }

  return 'npm';
}
