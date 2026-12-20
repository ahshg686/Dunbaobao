// Emit only the browser files from a specific Git revision.
const { execFileSync } = require('node:child_process');
const assert = require('node:assert/strict');
const git = (...args) => execFileSync('git',args,{encoding:'utf8'});
const sha = git('rev-parse','HEAD').trim();
const files = {};
for (const name of ['index.html','practice.html','style.css','app.js','practice.js','catalog.js']) {
  assert.match(git('ls-tree',sha,'--',name),/^100644 blob /);
  const body = git('show',sha + ':' + name);
  assert(body.trim() && !body.includes('\0'));
  assert(!/-----BEGIN .*PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{30}|github_pat_|AKIA[A-Z0-9]{16}/.test(body));
  files[name] = body;
}
const release = JSON.stringify({sha,files,pages:require('./pages.cjs')(files['catalog.js'])});
// Match the Worker response.text() limit and retain a byte ceiling.
assert(release.length<500000 && Buffer.byteLength(release)<650000);
process.stdout.write(release);
