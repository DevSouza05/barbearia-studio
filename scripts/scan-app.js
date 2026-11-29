const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');

function collectFiles(dir, exts = ['.ts', '.tsx', '.js', '.jsx']) {
  const out = [];
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      out.push(...collectFiles(full, exts));
    } else if (exts.includes(path.extname(name))) {
      out.push(full);
    }
  }
  return out;
}

async function checkFile(file) {
  const ext = path.extname(file).slice(1);
  const loader = ext === 'ts' ? 'ts' : ext === 'tsx' ? 'tsx' : ext === 'js' ? 'js' : 'jsx';
  try {
    await esbuild.build({
      entryPoints: [file],
      bundle: false,
      write: false,
      platform: 'node',
      format: 'cjs',
      loader: { ['.' + ext]: loader },
      logLevel: 'silent',
    });
    return null;
  } catch (err) {
    return err.errors || err.message || String(err);
  }
}

(async function main() {
  if (!fs.existsSync(SRC)) {
    console.error('No src directory found.');
    process.exit(1);
  }

  const files = collectFiles(SRC);
  console.log(`Scanning ${files.length} files in src/ ...`);

  let errors = 0;
  for (const f of files) {
    process.stdout.write('.');
    const res = await checkFile(f);
    if (res) {
      errors++;
      console.error(`\n\nError building ${path.relative(ROOT, f)}:`);
      if (Array.isArray(res)) {
        for (const e of res) {
          console.error(e.text || e.message || JSON.stringify(e));
        }
      } else {
        console.error(res);
      }
    }
  }

  console.log(`\nScan finished. ${errors} file(s) with build errors.`);
  process.exit(errors > 0 ? 2 : 0);
})();
