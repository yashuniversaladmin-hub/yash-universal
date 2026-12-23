const http = require('node:http');
const { spawn } = require('node:child_process');
const path = require('node:path');

const port = Number(process.env.PORT || 3001);

function inspectPort() {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    const request = http.get(
      { hostname: '127.0.0.1', port, path: '/', timeout: 3000 },
      (response) => {
        let html = '';
        response.setEncoding('utf8');
        response.on('data', (chunk) => { html += chunk; });
        response.on('end', () => {
          finish({
            inUse: true,
            isCustomerWebsite:
              response.statusCode < 500 &&
              response.headers['x-powered-by'] === 'Next.js' &&
              html.includes('Yash Universal | Daily Essentials in Asir'),
          });
        });
      },
    );

    request.on('timeout', () => {
      request.destroy();
      finish({ inUse: true, isCustomerWebsite: false });
    });
    request.on('error', (error) => {
      finish({
        inUse: error.code !== 'ECONNREFUSED',
        isCustomerWebsite: false,
      });
    });
  });
}

async function start() {
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid PORT value: ${process.env.PORT}`);
  }

  const existingServer = await inspectPort();
  if (existingServer.isCustomerWebsite) {
    console.log(`- Local: http://localhost:${port}`);
    console.log('Customer website is already running; reusing it.');
    console.log('Press Ctrl+C to close this extra launcher.');
    await new Promise((resolve) => {
      const keepAlive = setInterval(() => {}, 60000);
      const stopWaiting = () => {
        clearInterval(keepAlive);
        resolve();
      };
      process.once('SIGINT', stopWaiting);
      process.once('SIGTERM', stopWaiting);
    });
    return;
  }
  if (existingServer.inUse) {
    throw new Error(`Port ${port} is already in use by another service.`);
  }

  const nextCli = path.join(__dirname, '..', 'node_modules', 'next', 'dist', 'bin', 'next');
  const next = spawn(process.execPath, [nextCli, 'dev', '-p', String(port)], {
    stdio: 'inherit',
    env: process.env,
  });

  next.on('error', (error) => {
    console.error(`Could not start Next.js: ${error.message}`);
    process.exitCode = 1;
  });
  next.on('exit', (code, signal) => {
    process.exitCode = code ?? (signal ? 1 : 0);
  });
  process.on('SIGINT', () => next.kill('SIGINT'));
  process.on('SIGTERM', () => next.kill('SIGTERM'));
}

start().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
