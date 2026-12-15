import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { getVersion } from '../../version.js';
import { ciCommand } from './ci.js';

async function workflow(files: string[], packageName = 'sniff-qa'): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), 'sniff-ci-'));
  const cwd = vi.spyOn(process, 'cwd').mockReturnValue(root);
  const log = vi.spyOn(console, 'log').mockImplementation(() => {});
  try {
    for (const file of files) await writeFile(join(root, file), '{}');
    await ciCommand({ packageName });
    return await readFile(join(root, '.github/workflows/sniff.yml'), 'utf8');
  } finally {
    cwd.mockRestore();
    log.mockRestore();
    await rm(root, { recursive: true, force: true });
  }
}

describe('sniff ci', () => {
  it('can install a new npm app without a lockfile or setup-node cache', async () => {
    const yaml = await workflow(['package.json']);
    expect(yaml).toContain('run: npm install');
    expect(yaml).not.toContain('npm ci');
    expect(yaml).not.toContain("cache: 'npm'");
    expect(yaml).not.toContain('hashFiles');
  });

  it('skips dependency installation for a static site', async () => {
    const yaml = await workflow([]);
    expect(yaml).not.toContain('Install dependencies');
    expect(yaml).not.toContain("cache: 'npm'");
    expect(yaml).toContain('Run Sniff QA');
  });

  it.each(['package-lock.json', 'npm-shrinkwrap.json'])('uses %s for npm ci and caching', async (lock) => {
    const yaml = await workflow(['package.json', lock]);
    expect(yaml).toContain('run: npm ci');
    expect(yaml).toContain("cache: 'npm'");
    expect(yaml).toContain(`hashFiles('${lock}')`);
  });

  it('uses the same sniff version for both installs, the run and the browser cache', async () => {
    const yaml = await workflow(['package.json']);
    const pkg = `sniff-qa@${getVersion()}`;
    expect(yaml).toContain(`run: npx ${pkg} install --with-deps chromium`);
    expect(yaml).toContain(`run: npx ${pkg} install --deps-only chromium`);
    expect(yaml).toContain(`run: npx ${pkg} --ci`);
    expect(yaml.split('\n').find(line => line.includes('key:'))).toContain(getVersion());
  });

  it('preserves explicit package overrides', async () => {
    const yaml = await workflow(['package.json'], 'custom-sniff@1.2.3');
    expect(yaml).toContain('run: npx custom-sniff@1.2.3 --ci');
    expect(yaml.split('\n').find(line => line.includes('key:'))).toContain('custom-sniff@1.2.3');
  });
});
