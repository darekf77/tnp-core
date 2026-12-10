//#region imports
import { execFile } from 'node:child_process'; // @backend @esmRemove
import { promisify } from 'node:util'; // @backend @esmRemove

import { chalk, child_process, spawn } from './core-imports';
import { crossPlatformPath } from './cross-platform-path';
import { Helpers } from './helpers';
import { UtilsFilesFoldersSync } from './utils-files-folders';
import { UtilsTerminal } from './utils-terminal';
import { UtilsExecProc } from './utils-exec-proc';
//#endregion

//#region constants
//#region @backend
//#region  @esmRemove
const execFileAsync = promisify(execFile); //
//#endregion
//#endregion
//#endregion

export namespace UtilsCloudflare {
  //#region parse json text
  /**
   * usefull for extracting stuff from wrangler commmands output
   */
  export const parseJsonText = <T = unknown>(text: string): T | string => {
    // First, try parsing the entire text.
    try {
      return JSON.parse(text) as T;
    } catch {}

    // Remove ANSI escape sequences for searching.
    const clean = text.replace(/\x1B\[[0-?]*[ -/]*[@-~]/g, '');

    // Find the first valid JSON object or array.
    for (let start = 0; start < clean.length; start++) {
      const opening = clean[start];

      if (opening !== '{' && opening !== '[') {
        continue;
      }

      const stack: string[] = [];
      let inString = false;
      let escaped = false;

      for (let i = start; i < clean.length; i++) {
        const char = clean[i];

        if (inString) {
          if (escaped) {
            escaped = false;
          } else if (char === '\\') {
            escaped = true;
          } else if (char === '"') {
            inString = false;
          }
          continue;
        }

        if (char === '"') {
          inString = true;
        } else if (char === '{') {
          stack.push('}');
        } else if (char === '[') {
          stack.push(']');
        } else if (char === '}' || char === ']') {
          if (stack.pop() !== char) {
            break;
          }

          if (stack.length === 0) {
            const candidate = clean.slice(start, i + 1);

            try {
              return JSON.parse(candidate) as T;
            } catch {
              break;
            }
          }
        }
      }
    }

    // No JSON found — return the original text unchanged.
    return text;
  };
  //#endregion

  //#region execute wranglet quyer
  export const executeWranglerQuery = async <T = unknown>(
    sqlQuery: string,
    cwdWorker: string,
  ): Promise<T> => {
    //#region @backendFunc
    //#region @esmRemove
    const child = spawn(
      process.execPath,
      [
        './node_modules/wrangler/bin/wrangler.js',
        'd1',
        'execute',
        'TAON_D1',
        '--remote',
        '--json',
        '--command',
        sqlQuery,
      ],
      {
        cwd: cwdWorker,
        shell: false,
        stdio: 'pipe',
        env: {
          ...process.env,
          CI: 'true',
          NO_COLOR: '1',
          FORCE_COLOR: '0',
        },
      },
    );

    let stdout = '';
    let stderr = '';

    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');

    child.stdout.on('data', (chunk: any) => {
      stdout += chunk;
    });

    child.stderr.on('data', (chunk: any) => {
      stderr += chunk;
    });

    const exitCode = await new Promise<number>((resolve, reject) => {
      child.once('error', reject);

      // 'close' ensures stdout/stderr streams have finished.
      child.once('close', (code: any) => resolve(code ?? -1));
    });

    if (exitCode !== 0) {
      throw new Error(
        `Wrangler failed (exit code ${exitCode})\n` +
          `STDOUT:\n${stdout}\nSTDERR:\n${stderr}`,
      );
    }

    const result = parseJsonText<T>(stdout);

    if (typeof result === 'string') {
      throw new Error(`Wrangler did not return valid JSON:\n${stdout}`);
    }

    return result;
    //#endregion
    return void 0 as any;
    //#endregion
  };
  //#endregion

  //#region execute remote sql
  export async function executeRemoteSql(
    anySqlOrContextMigrationSql: string,
    cwdWorker: string,
  ): Promise<void> {
    await executeRemoteMigrationSql(anySqlOrContextMigrationSql, cwdWorker, '');
  }
  //#endregion

  //#region execture remote migration sql
  export async function executeRemoteMigrationSql(
    anySqlOrContextMigrationSql: string,
    cwdWorker: string,
    contextNameForMigration: string,
  ): Promise<void> {
    //#region @backendFunc
    //#region @esmRemove
    if (!anySqlOrContextMigrationSql.trim()) return;

    const sqlFileAbs = crossPlatformPath([
      cwdWorker,
      `tmp-taon-sql-exec-files/${contextNameForMigration ? `migration-${contextNameForMigration}` : 'sql-query'}-${new Date().getTime()}.sql`,
    ]);

    UtilsFilesFoldersSync.writeFile(sqlFileAbs, anySqlOrContextMigrationSql);

    const task = Helpers.actionStarted(
      `Executing on coudflare: ${chalk.bold(sqlFileAbs)}`,
    );

    while (true) {
      try {
        await execFileAsync(
          process.execPath,
          [
            './node_modules/wrangler/bin/wrangler.js',
            'd1',
            'execute',
            'TAON_D1',
            '--remote',
            '--file',
            sqlFileAbs,
            '--yes',
          ],
          {
            cwd: cwdWorker,
            maxBuffer: 20 * 1024 * 1024,
            shell: false,
            env: {
              ...process.env,
              CI: 'true',
              NO_COLOR: '1',
              FORCE_COLOR: '0',
            },
          },
        );
        break;
      } catch (e) {
        await UtilsTerminal.pressAnyKeyToTryAgainErrorOccurred(e);
      }
    }

    task.done();
    //#endregion
    //#endregion
  }
  //#endregion

  //#region get wrangler whoIam
  export type WranglerWhoAmI = {
    email?: string;
    accounts?: Array<{
      id: string;
      name: string;
    }>;
  };

  export function getWranglerWhoAmI(): WranglerWhoAmI | undefined {
    //#region @backendFunc
    //#region @esmRemove
    try {
      const stdout = child_process.execFileSync(
        process.execPath,
        ['./node_modules/wrangler/bin/wrangler.js', 'whoami', '--json'],
        {
          encoding: 'utf8',
          stdio: ['ignore', 'pipe', 'pipe'],
          shell: false,
          env: {
            ...process.env,
            CI: 'true',
            NO_COLOR: '1',
            FORCE_COLOR: '0',
          },
        },
      );

      return JSON.parse(stdout);
    } catch {
      return undefined;
    }
    //#endregion
    return void 0 as any;
    //#endregion
  }
  //#endregion

  //#region select account for currrent project

  export async function getWorkersSubdomain(
    accountId: string,
    apiToken: string,
  ): Promise<string> {
    //#region @backendFunc
    //#region @esmRemove
    const res = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/subdomain`,
      {
        headers: {
          Authorization: `Bearer ${apiToken}`,
        },
      },
    );

    if (!res.ok) {
      throw new Error(
        `Cloudflare API error ${res.status}: ${await res.text()}`,
      );
    }

    const json = (await res.json()) as {
      success: boolean;
      result?: {
        subdomain: string;
      };
      errors?: unknown[];
    };

    if (!json.success || !json.result?.subdomain) {
      throw new Error(`Cannot resolve Cloudflare workers.dev subdomain.`);
    }

    return json.result.subdomain;
    //#endregion
    return void 0 as any;
    //#endregion
  }

  //#endregion

  //#region is wrangelr logged in
  export async function isWranglerLoggedIn(): Promise<boolean> {
    //#region @backendFunc
    //#region @esmRemove
    try {
      const execFileAsync = promisify(execFile);

      const data = await execFileAsync(
        process.execPath,
        ['./node_modules/wrangler/bin/wrangler.js', 'whoami'],
        {
          shell: false,
          encoding: 'utf8',
          env: {
            ...process.env,
            CI: 'true',
            NO_COLOR: '1',
            FORCE_COLOR: '0',
          },
          timeout: 30_000,
        },
      );

      const dataStr = data.stdout + data.stderr;

      if (
        dataStr.includes('You are not authenticated') ||
        dataStr.includes('failed to fetch auth to') ||
        dataStr.includes('ERROR')
      ) {
        return false;
      }

      return true;
    } catch {
      return false;
    }
    //#endregion
    return void 0 as any;
    //#endregion
  }
  //#endregion

  //#region is worker deployed
  export async function isWorkerDeployed(
    cwdWorker: string,
    skipDiagnostics = false,
  ): Promise<boolean> {
    //#region @backendFunc
    //#region @esmRemove
    const task = skipDiagnostics
      ? undefined
      : Helpers.actionStarted('Checking if worker deployed');

    const execFileAsync = promisify(execFile);

    try {
      const result = await execFileAsync(
        process.execPath,
        [
          './node_modules/wrangler/bin/wrangler.js',
          'deployments',
          'list',
          '--json',
        ],
        {
          cwd: cwdWorker,
          env: {
            ...process.env,
            CI: 'true',
            NO_COLOR: '1',
            FORCE_COLOR: '0',
          },
          timeout: 30_000,
          shell: false,
        },
      );

      const deployments: unknown = JSON.parse(result.stdout);

      if (!Array.isArray(deployments)) {
        throw new Error('Unexpected Wrangler deployments list response');
      }

      return deployments.length > 0;
    } catch (error) {
      const { stderr, message } = error as Error & { stderr?: string };
      const output = `${stderr ?? ''}\n${message}`;

      if (/\[code:\s*(10090|10007)\s*\]/i.test(output)) {
        return false;
      }

      console.error(error);
      Helpers.error('Not able to check if worker is deployed', false, true);
      throw error;
    } finally {
      task?.done();
    }
    //#endregion
    return void 0 as any;
    //#endregion
  }
  //#endregion
}
