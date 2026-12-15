import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import net from 'node:net';
import { once } from 'node:events';
import { fileURLToPath, pathToFileURL } from 'node:url';

async function reservePort() {
  const server = net.createServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const port = server.address().port;
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  return port;
}

test('entry point reports a listen conflict and exits unsuccessfully', async () => {
  const port = await reservePort();
  const blocker = net.createServer().listen(port);
  await once(blocker, 'listening');
  const entry = fileURLToPath(new URL('../index.js', import.meta.url));
  const child = spawn(process.execPath, ['-e', `import(${JSON.stringify(pathToFileURL(entry).href)}); setTimeout(() => process.exit(2), 3000);`], {
    cwd: fileURLToPath(new URL('..', import.meta.url)),
    env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const childExit = once(child, 'exit');
  let output = '';
  child.stdout.setEncoding('utf8');
  child.stderr.setEncoding('utf8');
  child.stdout.on('data', (chunk) => { output += chunk; });
  child.stderr.on('data', (chunk) => { output += chunk; });
  try {
    const [code] = await childExit;
    assert.equal(code, 1);
    assert.match(output, new RegExp(`Server failed to listen on port ${port}`));
    assert.match(output, /EADDRINUSE/);
  } finally {
    blocker.close();
    if (child.exitCode === null) await childExit;
  }
});
