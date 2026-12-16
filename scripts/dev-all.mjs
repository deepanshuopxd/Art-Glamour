import { spawn } from 'node:child_process';

function launch(name, script) {
  const proc = spawn('npm', ['run', script], {
    stdio: ['inherit', 'pipe', 'pipe'],
    shell: process.platform === 'win32',
    env: process.env,
  });

  proc.stdout.on('data', (chunk) => {
    for (const line of String(chunk).split(/\r?\n/)) {
      if (line.trim()) console.log(`[${name}] ${line}`);
    }
  });

  proc.stderr.on('data', (chunk) => {
    for (const line of String(chunk).split(/\r?\n/)) {
      if (line.trim()) console.error(`[${name}] ${line}`);
    }
  });

  return proc;
}

console.log('Starting Art Glamour Backend API (port 4000) and Storefront Web (port 3000)...');
const apiProc = launch('api', 'dev:api');
const webProc = launch('web', 'dev:web');

function shutdown() {
  try { apiProc.kill(); } catch {}
  try { webProc.kill(); } catch {}
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

apiProc.on('exit', (code) => {
  if (code && code !== 0) {
    console.error(`[api] exited with code ${code}`);
  }
});
webProc.on('exit', (code) => {
  if (code && code !== 0) {
    console.error(`[web] exited with code ${code}`);
  }
});
