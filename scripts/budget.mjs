// Fails if total gzipped JS in dist/ exceeds the budget.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const LIMIT = 50 * 1024;
const walk = (d) =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const js = walk('dist').filter((f) => f.endsWith('.js'));
const total = js.reduce((n, f) => n + gzipSync(readFileSync(f)).length, 0);
console.log(`JS gzipped: ${(total / 1024).toFixed(2)} KB in ${js.length} file(s) (budget 50 KB)`);
if (js.length === 0 || total > LIMIT) {
  console.error(js.length === 0 ? 'No JS found in dist/' : 'Budget exceeded');
  process.exit(1);
}
