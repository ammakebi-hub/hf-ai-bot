export default function handler(_req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    ok: true,
    app: 'HF AI Bot',
    mode: 'dashboard-foundation',
    integrations: {
      deriv: 'client-adapter-available',
      ctrader: 'oauth-setup-required'
    },
    liveExecution: 'disabled',
    note: 'No broker account is connected by this health check.'
  });
}
