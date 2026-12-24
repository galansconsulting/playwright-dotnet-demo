// Downloads the sample application at a pinned commit and builds it.
// Written in Node so that it runs the same way on Windows, macOS and Linux.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const REPOSITORY = 'https://github.com/NimblePros/eShopOnWeb.git';
const COMMIT = '06926d90cb4e6f0ff623d13b464ccb8656ba893b';
const appDir = resolve('.app');

const run = (command, args, cwd = process.cwd()) => {
  console.log(`> ${command} ${args.join(' ')}`);
  execFileSync(command, args, { cwd, stdio: 'inherit' });
};

if (!existsSync(join(appDir, '.git'))) {
  run('git', ['init', '--quiet', appDir]);
  run('git', ['remote', 'add', 'origin', REPOSITORY], appDir);
}
run('git', ['fetch', '--depth', '1', 'origin', COMMIT], appDir);
run('git', ['checkout', '--quiet', '--detach', COMMIT], appDir);

// Both sites are served over HTTPS on localhost, which needs a development certificate.
run('dotnet', ['dev-certs', 'https']);
run('dotnet', ['build', join('src', 'Web', 'Web.csproj'), '--nologo', '-v', 'quiet'], appDir);
run('dotnet', ['build', join('src', 'PublicApi', 'PublicApi.csproj'), '--nologo', '-v', 'quiet'], appDir);
