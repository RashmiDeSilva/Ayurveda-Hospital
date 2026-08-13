const { spawn } = require('child_process');
const path = require('path');

const root = path.resolve(__dirname, '..');
const serverRoot = path.join(root, 'server');
const clientRoot = path.join(root, 'client');

function startService(name, cwd, args) {
  const isWindows = process.platform === 'win32';
  const command = isWindows ? 'cmd.exe' : 'npm';
  const spawnArgs = isWindows ? ['/d', '/s', '/c', `npm.cmd ${args.join(' ')}`] : args;

  const child = spawn(command, spawnArgs, {
    cwd,
    detached: true,
    stdio: 'ignore',
    windowsHide: true,
  });

  child.unref();
  console.log(`${name} started (pid ${child.pid})`);
}

startService('Server', serverRoot, ['start']);
startService('Client', clientRoot, ['run', 'dev']);

console.log('Muthumuni AYU services are starting on http://localhost:5000 and http://localhost:5173');
