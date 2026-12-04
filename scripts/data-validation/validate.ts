import fs from 'node:fs';
import path from 'node:path';
import {
  getAllBrands,
  getAllClients,
  getAllIpTypes,
  getAllKeywords,
  getAllProtocols,
  getAllRoutes,
} from '../../src/utils/data';

let errors = 0;

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error(`[FAIL] ${msg}`);
    errors++;
  }
}

const brands = getAllBrands();
const routes = getAllRoutes();
const ipTypes = getAllIpTypes();
const clients = getAllClients();
const protocols = getAllProtocols();
const keywords = getAllKeywords();

assert(brands.length >= 6, `Expected at least 6 brand slots, got ${brands.length}`);
for (const b of brands) {
  assert(Boolean(b.brand_id && b.brand_slug && b.brand_name), `Brand missing id/slug/name: ${JSON.stringify(b)}`);
  assert(Array.isArray(b.packages) && b.packages.length > 0, `Brand ${b.brand_id} missing packages array`);
  assert(Array.isArray(b.test_records), `Brand ${b.brand_id} missing test_records`);
}

assert(routes.length >= 6, `Expected >= 6 routes, got ${routes.length}`);
assert(ipTypes.length >= 4, `Expected >= 4 IP types, got ${ipTypes.length}`);
assert(clients.length >= 10, `Expected >= 10 clients, got ${clients.length}`);
assert(protocols.length >= 8, `Expected >= 8 protocols, got ${protocols.length}`);
assert(keywords.length >= 250, `Expected >= 250 keywords, got ${keywords.length}`);

// Check IndexNow verification file matches config
const keyFile = path.resolve(process.cwd(), 'public/jdm2026a9f4c8e1b7d3056f2a8c4e91b.txt');
assert(fs.existsSync(keyFile), 'IndexNow verification key file missing in public/');
if (fs.existsSync(keyFile)) {
  const keyText = fs.readFileSync(keyFile, 'utf-8').trim();
  assert(keyText === 'jdm2026a9f4c8e1b7d3056f2a8c4e91b', 'IndexNow key file content mismatch');
}

if (errors > 0) {
  console.error(`Data validation failed with ${errors} error(s).`);
  process.exit(1);
}

console.log(
  `[PASS] Data validation succeeded: ${brands.length} brands, ${routes.length} routes, ${ipTypes.length} IP types, ${clients.length} clients, ${protocols.length} protocols, ${keywords.length} keywords.`
);
