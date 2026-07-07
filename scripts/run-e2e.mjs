import { spawn } from 'node:child_process';

const port = 3000;
const url = `http://127.0.0.1:${port}`;
const healthUrl = `${url}/robots.txt`;

function cleanupPort() {
  if (process.platform !== 'win32') return Promise.resolve();
  return new Promise((resolve) => {
    const cleanup = spawn('powershell', [
      '-NoProfile',
      '-Command',
      `Get-NetTCPConnection -LocalPort ${port} -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }`
    ], { stdio: 'ignore', windowsHide: true });
    cleanup.on('exit', resolve);
  });
}

function waitForServer(deadlineMs = 120_000) {
  const startedAt = Date.now();
  return new Promise(async (resolve, reject) => {
    while (Date.now() - startedAt <= deadlineMs) {
      try {
        const response = await fetch(healthUrl, { signal: AbortSignal.timeout(10_000) });
        if (response.status < 500) {
          resolve();
          return;
        }
      } catch {
        // Retry until the deadline; Next may still be compiling.
      }
      await new Promise((r) => setTimeout(r, 1_000));
    }
    reject(new Error(`Timed out waiting for ${healthUrl}`));
  });
}

function run(command, args, options = {}) {
  const useShell = process.platform === 'win32';
  return spawn(useShell ? [command, ...args].join(' ') : command, useShell ? [] : args, {
    stdio: 'inherit',
    shell: useShell,
    ...options
  });
}

await cleanupPort();

const server = run('npx', ['next', 'dev', '-H', '127.0.0.1', '-p', String(port)], {
  env: { ...process.env, FORCE_COLOR: '0' }
});

let finished = false;
let serverExitedEarly = false;

server.on('exit', (code) => {
  if (!finished) {
    serverExitedEarly = true;
    console.error(`Next dev server exited early with code ${code ?? 1}.`);
  }
});

function stopServer() {
  if (finished) return;
  finished = true;
  server.kill();
  if (process.platform === 'win32') {
    spawn('powershell', [
      '-NoProfile',
      '-Command',
      `Get-NetTCPConnection -LocalPort ${port} -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }`
    ], { stdio: 'ignore', windowsHide: true });
  }
}

process.on('SIGINT', () => {
  stopServer();
  process.exit(130);
});
process.on('SIGTERM', () => {
  stopServer();
  process.exit(143);
});

try {
  await waitForServer();
  if (serverExitedEarly) throw new Error('Next dev server exited before Playwright could run.');
  const testProcess = run('npx', ['playwright', 'test', '--config=playwright.config.ts'], {
    env: { ...process.env, PLAYWRIGHT_SKIP_WEBSERVER: '1' }
  });
  const exitCode = await new Promise((resolve) => testProcess.on('exit', (code) => resolve(code ?? 1)));
  stopServer();
  process.exit(exitCode);
} catch (error) {
  console.error(error.message);
  stopServer();
  process.exit(1);
}
