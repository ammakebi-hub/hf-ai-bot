# HF AI Bot

Mobile-friendly trading dashboard foundation for Deriv and cTrader, built with React and Vite.

## Run locally

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

## Included

- Responsive dashboard and navigation
- Deriv browser WebSocket adapter: authorize, read balance, read portfolio, read active symbols, request contract proposals, and explicitly confirmed order/close methods
- Deriv connection screen (token remains in browser memory and is cleared when disconnected)
- cTrader OAuth URL helper and setup status
- Market watch, M1/M5 strategy configuration and risk-control UI
- API health endpoint at `/api/health`
- GitHub Actions build check

## Configuration

Copy `.env.example` to your local `.env` and set `VITE_DERIV_APP_ID` after registering a Deriv application. For deployments, set the variable in the hosting provider's environment settings.

For cTrader, register an Open API application and configure its redirect URI. The client secret must remain server-side. See [docs/INTEGRATIONS.md](docs/INTEGRATIONS.md).

## Safety and limitations

This repository is not yet a complete autonomous trading system. cTrader token exchange/account authorization, live market-data subscriptions, server-side credential storage, order execution adapters, and audited automated risk enforcement remain unfinished. The UI keeps automatic execution disabled.

Use demo accounts first. Never commit broker passwords, API tokens, client secrets or refresh tokens. A static website does not keep trading after the browser closes. Continuous automated execution requires a persistent worker or broker-hosted execution service; free tiers may sleep or limit usage.
