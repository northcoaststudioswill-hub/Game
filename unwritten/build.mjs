// Bundles src/ into one self-contained index.html (no network requests at runtime).
//   node build.mjs           -> writes ./index.html
//   node build.mjs --serve   -> also serves it on http://localhost:8080 and rebuilds on request
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';

const dev = process.argv.includes('--dev') || process.argv.includes('--serve');

async function bundle() {
  const result = await build({
    entryPoints: ['src/main.js'],
    bundle: true,
    format: 'iife',
    minify: !process.argv.includes('--dev'),
    target: ['es2020', 'safari15'],
    write: false,
    legalComments: 'none',
    logLevel: 'warning',
  });
  const js = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  const shell = readFileSync('src/shell.html', 'utf8');
  const html = shell.replace('<!--BUNDLE-->', () => `<script>\n${js}\n</script>`);
  writeFileSync('index.html', html);
  return html;
}

const html = await bundle();
console.log(`index.html  ${(html.length / 1024).toFixed(0)} KB`);

if (process.argv.includes('--serve')) {
  createServer(async (req, res) => {
    try {
      const page = await bundle();
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
      res.end(page);
    } catch (e) {
      res.writeHead(500); res.end(String(e));
    }
  }).listen(8080, () => console.log('http://localhost:8080'));
}
