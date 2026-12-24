import { parseArgs } from 'node:util';
const { values } = parseArgs({options:{version:{type:'string'}}});
const version = values.version ?? process.versions.node;
const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
const ok = match && ((Number(match[1]) === 22 && (Number(match[2]) > 23 || (Number(match[2]) === 23 && Number(match[3]) >= 4))) || Number(match[1]) >= 24);
if (!ok) { console.error(`Unsupported Node.js ${version}; use Node 22.23.4+ (22.x) or 24+.`); process.exitCode=1; }
else console.log(`Node.js ${version}: runtime checks passed`);
