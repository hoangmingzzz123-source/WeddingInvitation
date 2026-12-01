import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {readFileSync} from 'node:fs';
const vite=await createServer({server:{middlewareMode:true},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}});
try {
  const {defaultPackagePrices:base,discountAll,uniformPrice,pricesToRow,pricesFromRow,validatePrices,effectivePrice,priceTiers}=await vite.ssrLoadModule('/src/data/packagePrices.ts');
  const discount=discountAll(base,20);
  assert.equal(effectivePrice(discount,'109k'),87200);
  assert.equal(effectivePrice(discount,'159k'),127200);
  assert.equal(effectivePrice(discount,'199k'),159200);
  const uniform=uniformPrice(base,99000);
  assert(priceTiers.every(t=>effectivePrice(uniform,t)===99000));
  assert.deepEqual(discountAll(uniform,0),base);
  assert.deepEqual(pricesFromRow({id:1,updated_at:'test',...pricesToRow(discount)}),discount);
  assert.throws(()=>uniformPrice(base,150000));
  assert.throws(()=>discountAll(base,100));
  assert.throws(()=>validatePrices({...base,'109k':{original:109000,sale:-1}}));
  assert.throws(()=>validatePrices({...base,'109k':{original:109000,sale:110000}}));
  const migration=readFileSync('supabase/migrations/202612010008_site_package_prices.sql','utf8');
  assert.match(migration,/enable row level security/i);
  assert.match(migration,/admin_update_package_prices[\s\S]*public\.is_admin\(\)/);
  assert(!/update public\.customer_orders/i.test(migration));
  console.log('PASS: independent prices, shared percentage discount, uniform pricing, reset, validation and migration policy checks.');
} finally {await vite.close();}
