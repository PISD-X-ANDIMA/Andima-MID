import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../lib/loginDestination.ts', import.meta.url), 'utf8');
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const exports = {};
runInNewContext(code, { exports });

test('posisi direktur masuk ke MID, IT ke SMKI, dan posisi lain tidak mendapat tujuan', () => {
  assert.equal(exports.getLoginDestination('0ec333af-8737-413f-adab-841a3067e485'), '/dashboard');
  assert.equal(exports.getLoginDestination('4acac2d4-8441-4cd8-bcd3-cf3ce4ca0ee0'), '/dashboard');
  assert.equal(exports.getLoginDestination('265c9357-105c-437c-a244-6897122f17c1'), '/smki/dashboard');
  assert.equal(exports.getLoginDestination('unknown'), null);
});
