import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { FiberRPC, DemoFiber } from './fiber.mjs';

// FiberTipJar: pay-per-read articles + creator tips over Fiber Network.
// Real mode: set FIBER_RPC_URL to your fnn node. Demo mode otherwise (labelled in UI).
const demo = !process.env.FIBER_RPC_URL;
const fiber = demo ? new DemoFiber() : new FiberRPC();
const articles = [
  { id: 'a1', title: 'Why micropayments finally work', priceCkb: 1, teaser: 'Card fees kill sub-dollar content. Payment channels change the math…', body: 'Full text: a 1 CKB tip settles off-chain in milliseconds, no card minimum, no platform cut. Fiber invoices are bech32m strings any wallet can pay; the publisher verifies settlement by payment hash before unlocking.' },
  { id: 'a2', title: 'Paying AI agents per API call', priceCkb: 2, teaser: 'Agents cannot hold credit cards. They can hold channels…', body: 'Full text: an agent pays a Fiber invoice per request, the server checks get_invoice status, then serves the result. No accounts, no API keys to leak, exact per-call pricing.' },
];
const orders = new Map();
const send = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  try {
    if (u.pathname === '/') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(await readFile(new URL('./public/index.html', import.meta.url))); }
    if (u.pathname === '/api/articles') return send(res, 200, { demo, articles: articles.map(({ body, ...a }) => a) });
    if (u.pathname === '/api/buy' && req.method === 'POST') {
      const { id } = JSON.parse(await new Promise(r => { let d = ''; req.on('data', c => d += c); req.on('end', () => r(d)); }));
      const a = articles.find(x => x.id === id); if (!a) return send(res, 404, { error: 'no article' });
      const inv = await fiber.newInvoice({ amountCkb: a.priceCkb, description: `FiberTipJar: ${a.title}` });
      orders.set(inv.payment_hash, { articleId: id, amountCkb: a.priceCkb });
      return send(res, 200, { invoice: inv.invoice_address, paymentHash: inv.payment_hash, amountCkb: a.priceCkb, demo });
    }
    if (u.pathname === '/api/status') {
      const hash = u.searchParams.get('hash'); const order = orders.get(hash);
      if (!order) return send(res, 404, { error: 'unknown order' });
      const inv = await fiber.getInvoice(hash);
      const paid = inv.status === 'Paid';
      return send(res, 200, { status: inv.status, ...(paid ? { body: articles.find(a => a.id === order.articleId).body } : {}) });
    }
    if (u.pathname === '/api/demo-pay' && req.method === 'POST') {
      if (!demo) return send(res, 403, { error: 'real mode: pay the invoice from a Fiber wallet' });
      const { hash } = JSON.parse(await new Promise(r => { let d = ''; req.on('data', c => d += c); req.on('end', () => r(d)); }));
      await fiber.settle(hash); return send(res, 200, { ok: true });
    }
    send(res, 404, { error: 'not found' });
  } catch (e) { send(res, 500, { error: String(e.message || e) }); }
});
server.listen(process.env.PORT || 8787, () => console.log(`FiberTipJar http://localhost:${process.env.PORT || 8787} demo=${demo}`));
