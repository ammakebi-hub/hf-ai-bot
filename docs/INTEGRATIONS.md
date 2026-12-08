# Broker integration plan

## Deriv

The browser-side Deriv WebSocket adapter is in `src/lib/deriv-client.js`. It supports connection, authorization, account balance, portfolio, active symbols, proposal quotes, and explicitly confirmed buy/sell requests.

Setup:
1. Register a Deriv application in the Deriv account and configure the allowed redirect URL.
2. Set the public application ID as `VITE_DERIV_APP_ID` in the deployment environment.
3. Create a Deriv API token with only the permissions required for the chosen account workflow.
4. Keep the token in memory only; do not paste it into source files, chat, GitHub, or screenshots.
5. Start with a demo account. Test symbol availability, contract types, stake limits, quote expiry and order errors before any live use.

The adapter intentionally does not implement an automatic strategy loop or enable live orders by default. The caller must explicitly pass the live-order confirmation phrase to the order method.

## cTrader

cTrader uses OAuth. Register an Open API application and configure its redirect URI. The browser helper in `src/lib/ctrader-oauth.js` builds the authorization URL and validates callback parameters.

The authorization-code exchange and refresh-token storage must be implemented on a trusted backend. The cTrader client secret must never be exposed in Vite variables or browser JavaScript. Before order execution, implement state/nonce validation, PKCE where supported by the provider flow, encrypted token storage, account selection, symbol metadata, volume normalization, stop-loss validation, and order reconciliation.

## Hosting and execution limits

This Vite app can be deployed as a static site. A static site does not keep running a strategy when the browser is closed. Serverless functions are request-driven and are not an always-on trading process. Continuous automated execution needs an always-on worker or a broker-hosted execution facility; free tiers may sleep, cap runtime, or require a paid plan.

## Safety gates before live trading

- Demo-only default; live trading remains disabled in the UI.
- Explicit confirmation for each live order until automated execution is fully audited.
- Server-side daily loss cap, per-trade risk cap, max concurrent positions and emergency stop.
- Validate broker minimum/maximum volume, tick size, contract type, margin and market status.
- Always attach and verify stop loss where supported; reconcile fills and rejected orders.
- Never claim a trade was placed until the broker confirms the order response.
