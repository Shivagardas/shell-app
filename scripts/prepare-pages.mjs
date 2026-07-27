import { copyFile, cp, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const outputDirectory = join('dist', 'shell-app');

await copyFile(
  join(outputDirectory, 'index.html'),
  join(outputDirectory, '404.html'),
);
await writeFile(join(outputDirectory, '.nojekyll'), '');
await cp(
  join('dist', 'enterprise-mfe'),
  join(outputDirectory, 'mfe'),
  { recursive: true },
);
