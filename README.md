# ORDORA

**Intelligent Order Decision Support for Garment Manufacturers**

ORDORA is a React + TypeScript + Vite frontend prototype designed to help garment manufacturers evaluate incoming buyer inquiries across profitability, knit-line capacity, material readiness, and delivery schedule feasibility before making commitment decisions.

### Prototype Website Link: https://ordora-ai-liart.vercel.app

## Core Modules

- **Overview & Orders (`/dashboard`, `/dashboard/orders`)**: Executive KPIs, order status breakdown, and inquiry inspection drawer.
- **New Order Intake (`/dashboard/new-order`)**: Multi-section intake form with validation, unit normalization (`Pieces (pcs)` / `Dozens (dz)`), live costing snapshot, and local draft/submission persistence.
- **Order Analysis (`/dashboard/analysis`)**: Seven-dimension rule-based evaluation (`ACCEPT` / `NEGOTIATE` / `REJECT` / `INSUFFICIENT DATA`), execution guards, financial breakdown, and actionable recommendations.
- **What-If Simulator (`/dashboard/simulator`)**: Non-destructive sensitivity testing for Target FOB, fabric cost, CM cost, line efficiency, active lines, and shipment dates.
- **Negotiation Assistant (`/dashboard/negotiation`)**: Margin-floor pricing recommendations, operational concessions, and ready-to-copy buyer counter-offer email drafts.
- **Order History (`/dashboard/history`)**: Local archive of submitted orders with submission-time decision/score snapshots and live re-evaluation links.

## Scripts

```bash
npm run dev
npm run lint
npx tsc -b
npm run build
node --test tests/orderValidation.test.mjs
```
