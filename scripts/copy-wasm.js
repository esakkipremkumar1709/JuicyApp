const fs = require('fs');
const path = require('path');

const projectRoot = path.resolve(__dirname, '..');
const wasmSrc = path.join(projectRoot, 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm');
const targets = [
  path.join(projectRoot, 'public', 'sql-wasm.wasm'),
  path.join(projectRoot, 'public', 'assets', 'sql-wasm.wasm')
];

if (fs.existsSync(wasmSrc)) {
  for (const target of targets) {
    const dir = path.dirname(target);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.copyFileSync(wasmSrc, target);
  }
  console.log('✅ [SQLITE] Synced matching sql-wasm.wasm to public and public/assets');
} else {
  console.warn('⚠️ [SQLITE] sql-wasm.wasm not found in node_modules/sql.js/dist');
}
