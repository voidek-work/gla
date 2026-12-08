import fs from 'node:fs';
import path from 'node:path';

/**
 * Resolves an optional transparent creative cutout (.webp or .png) placed in public/img/creatives/.
 */
export function resolveCreativeAsset(name: string): string | undefined {
  const creativesDir = path.resolve(process.cwd(), 'public', 'img', 'creatives');
  for (const ext of ['.webp', '.png']) {
    if (fs.existsSync(path.join(creativesDir, name + ext))) {
      return '/img/creatives/' + name + ext;
    }
  }
  return undefined;
}
