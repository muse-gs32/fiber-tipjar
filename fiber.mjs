// Fiber Network JSON-RPC adapter (fnn node, default http://127.0.0.1:8227)
// Docs: https://www.fiber.world/docs/concept/payments/invoice-guide
export const ckbToShannonHex = ckb => '0x' + BigInt(Math.round(ckb * 1e8)).toString(16);
export class FiberRPC {
  constructor(url = process.env.FIBER_RPC_URL || 'http://127.0.0.1:8227') { this.url = url; this.id = 0; }
  async call(method, params) {
    const r = await fetch(this.url, { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: ++this.id, method, params }) });
    const j = await r.json();
    if (j.error) throw new Error(j.error.message || JSON.stringify(j.error));
    return j.result;
  }
  newInvoice({ amountCkb, description, expiry = 3600 }) {
    return this.call('new_invoice', { amount: ckbToShannonHex(amountCkb),
      currency: process.env.FIBER_CURRENCY || 'Fibt', description, expiry: '0x' + expiry.toString(16) });
  }
  getInvoice(paymentHash) { return this.call('get_invoice', { payment_hash: paymentHash }); }
  nodeInfo() { return this.call('node_info', {}); }
}
// Offline demo backend: same interface, clearly labelled, for UI evaluation without a node.
export class DemoFiber {
  constructor() { this.invoices = new Map(); }
  async newInvoice({ amountCkb, description }) {
    const hash = '0x' + [...crypto.getRandomValues(new Uint8Array(32))].map(b => b.toString(16).padStart(2, '0')).join('');
    const inv = { invoice_address: `fibt${Math.round(amountCkb * 1e8)}demo${hash.slice(2, 42)}`, payment_hash: hash, status: 'Open', description };
    this.invoices.set(hash, inv); return inv;
  }
  async getInvoice(hash) { const i = this.invoices.get(hash); if (!i) throw new Error('invoice not found'); return i; }
  async settle(hash) { const i = this.invoices.get(hash); if (i) i.status = 'Paid'; return i; }
}
