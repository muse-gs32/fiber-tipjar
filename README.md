# FiberTipJar — pay-per-read over Fiber Network

Built for **Show Me the Use Case: Fiber Network Product Hackathon** ($20,000, CKBoost).

## The problem
Sub-dollar content cannot be sold with cards: fixed fees and minimums eat the price, so
creators are forced into subscriptions and ads. Readers who want one article must create
accounts and hand over card details.

## The product
FiberTipJar sells individual articles (and creator tips) for 1–2 CKB. The reader pays a
Fiber invoice; the server verifies settlement by payment hash (`get_invoice`) and only
then unlocks the text. No account, no card, no platform cut. The same flow prices AI-agent
API calls per request.

## How it uses Fiber
- `fiber.mjs` — JSON-RPC adapter for a real `fnn` node: `new_invoice` (amount in shannons,
  hex-encoded, currency `Fibt` testnet / `Fibb` mainnet), `get_invoice`, `node_info`.
  Invoice format follows the official guide: https://www.fiber.world/docs/concept/payments/invoice-guide
- Orders bind article + amount + payment hash server-side; content is released only on
  `Paid` status from the node, never on a browser callback.
- Demo mode (no node configured) simulates invoices and is labelled as such in the UI, so
  judges can evaluate the flow without running a node. It never pretends to be real payment.

## Run
```bash
npm test          # unit tests
npm start         # demo mode on http://localhost:8787
# Real testnet payments: run an fnn testnet node (see fiber.world quick-start), then
FIBER_RPC_URL=http://127.0.0.1:8227 npm start
```

## Business model
Take-rate on unlocks (e.g. 5%) once volume exists; hosted version for newsletters/blogs;
per-call API metering for agent services. Market: independent writers, docs, datasets,
agent tooling — anywhere price < $1 and accounts are friction.

## Limitations
Demo invoices are simulated; real settlement needs a funded fnn node with channels.
No refund flow yet (invoices expire unpaid instead). AI-assisted development; code reviewed
and tested by the author.
