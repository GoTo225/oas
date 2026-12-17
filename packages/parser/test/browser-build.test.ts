import fs from 'node:fs';
import { isBuiltin } from 'node:module';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import pkg from '../package.json' with { type: 'json' };

const distDir = path.join(import.meta.dirname, '../dist');

/**
 * The build has lazy imports of Node modules that are only needed to read files and URLs in Node.
 * Bundlers that target browsers can't resolve them and fail, unless the `browser` field in our
 * `package.json` tells them to leave the module out.
 */
describe('Browser build', () => {
  it('should exclude every imported Node module through the `browser` field', () => {
    const source = fs
      .readdirSync(distDir, { recursive: true, encoding: 'utf8' })
      .filter(name => name.endsWith('.js'))
      .map(name => fs.readFileSync(path.join(distDir, name), 'utf8'))
      .join('\n');

    const imported = Array.from(
      source.matchAll(/(?:\bfrom |\bimport\(|\bimport )["']([^"']+)["']/g),
      match => match[1],
    );
    const nodeModules = Array.from(new Set(imported.filter(name => isBuiltin(name)))).toSorted();

    expect(nodeModules).toContain('fs');
    expect(Object.keys(pkg.browser).toSorted()).toStrictEqual(nodeModules);
  });
});
