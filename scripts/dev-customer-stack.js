const { spawn } = require('node:child_process');
const path = require('node:path');

const npmCli = process.env.npm_execpath;
if (!npmCli) {
  console.error('Unable to locate npm. Start this script with `npm run dev`.');
  process.exit(1);
}

const root = path.resolve(__dirname, '..');
const services = [
  { name: 'backend', args: ['--prefix', 'backend', 'run', 'start:dev'] },
  { name: 'customer website', args: ['--prefix', 'customer-website', 'run', 'dev'] },
];

let stopping = false;
let exitCode = 0;
const children = services.map(({ name, args }) => {
  const child = spawn(process.execPath, [npmCli, ...args], {
    cwd: root,
    env: process.env,
    stdio: 'inherit',
  });

  child.on('error', (error) => {
    console.error(`Could not start ${name}: ${error.message}`);
    exitCode = 1;
    stopChildren();
  });
  child.on('exit', (code) => {
    if (!stopping) {
      exitCode = code ?? 1;
      stopChildren();
    }
  });

  return child;
});

function stopChildren() {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    if (child.exitCode === null && !child.killed) child.kill();
  }
}

process.on('SIGINT', () => {
  exitCode = 130;
  stopChildren();
});
process.on('SIGTERM', () => {
  exitCode = 143;
  stopChildren();
});
process.on('exit', () => {
  process.exitCode = exitCode;
});
