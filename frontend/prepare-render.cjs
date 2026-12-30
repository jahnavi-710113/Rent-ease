const fs = require('fs');
const path = require('path');
const srcDir = path.join(__dirname, 'src');

function walk(dir) {
  let out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out = out.concat(walk(full));
    else if (/\.(js|jsx)$/.test(e.name)) out.push(full);
  }
  return out;
}

for (const file of walk(srcDir)) {
  let c = fs.readFileSync(file, 'utf8');
  let n = c.replace(/(['"])http:\/\/localhost:5000\1/g, "(import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000')");
  if (n !== c) {
    fs.writeFileSync(file, n, 'utf8');
    console.log('Updated:', file);
  }
}
