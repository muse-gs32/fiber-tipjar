import { test } from 'node:test'; import assert from 'node:assert';
import { ckbToShannonHex, DemoFiber } from '../fiber.mjs';
test('ckb to shannon hex', () => { assert.equal(ckbToShannonHex(1), '0x5f5e100'); assert.equal(ckbToShannonHex(100), '0x2540be400'); });
test('demo invoice lifecycle', async () => { const f = new DemoFiber();
  const inv = await f.newInvoice({ amountCkb: 1, description: 'x' });
  assert.match(inv.invoice_address, /^fibt100000000/);
  assert.equal((await f.getInvoice(inv.payment_hash)).status, 'Open');
  await f.settle(inv.payment_hash);
  assert.equal((await f.getInvoice(inv.payment_hash)).status, 'Paid'); });
