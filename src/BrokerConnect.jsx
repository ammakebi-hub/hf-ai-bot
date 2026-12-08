import React, { useEffect, useRef, useState } from 'react';
import { DerivClient } from './lib/deriv-client.js';
import { Cable, CircleAlert, LoaderCircle, LockKeyhole } from 'lucide-react';

export default function BrokerConnect({ broker }) {
  const [token, setToken] = useState('');
  const [status, setStatus] = useState('Not connected');
  const [busy, setBusy] = useState(false);
  const [account, setAccount] = useState(null);
  const [error, setError] = useState('');
  const client = useRef(null);

  useEffect(() => () => client.current?.disconnect(), []);

  async function connectDeriv(event) {
    event.preventDefault();
    setBusy(true); setError(''); setAccount(null); setStatus('Connecting…');
    try {
      const api = new DerivClient();
      client.current?.disconnect();
      client.current = api;
      const auth = await api.authorize(token, 'demo');
      const [balance, portfolio] = await Promise.all([api.getBalance(), api.getPortfolio()]);
      setAccount({
        loginid: auth.loginid,
        currency: balance.currency || auth.currency,
        balance: balance.balance,
        positions: portfolio.contracts?.length ?? 0
      });
      setStatus('Connected to Deriv demo');
      setToken('');
    } catch (e) {
      client.current?.disconnect(); client.current = null;
      setStatus('Connection failed'); setError(e.message || 'Unable to connect.');
    } finally { setBusy(false); }
  }

  function disconnect() {
    client.current?.disconnect(); client.current = null;
    setAccount(null); setStatus('Disconnected'); setError('');
  }

  return <section className="panel page-panel">
    <div className="eyebrow">SECURE BROKER LINK</div>
    <h2>{broker} connection</h2>
    {broker === 'Deriv' ? <>
      <p className="subtext">Connect your Deriv demo account using a Personal Access Token (PAT). The token is held in memory for this browser session and is not saved to local storage or sent to the HF AI Bot backend.</p>
      <form onSubmit={connectDeriv} className="connect-form">
        <label>Deriv Personal Access Token
          <input type="password" autoComplete="off" value={token} onChange={e => setToken(e.target.value)} placeholder="Paste your demo PAT here" required disabled={busy || !!account}/>
        </label>
        <div className="notice"><LockKeyhole size={17}/><span>Use a demo token with the trade permission. Never share the token in chat or commit it to GitHub. This connection test only reads account balance and open positions; automatic orders remain disabled.</span></div>
        <button className="primary-btn" type="submit" disabled={busy || !!account}>{busy ? <LoaderCircle size={16} className="spin"/> : <Cable size={16}/>} {busy ? 'Connecting…' : 'Connect Deriv Demo'}</button>
      </form>
      <div className="connection-status"><span className={account ? 'status-dot online' : 'status-dot'}/>{status}</div>
      {error && <div className="error-note"><CircleAlert size={16}/>{error}</div>}
      {account && <div className="account-box"><div><small>Account</small><b>{account.loginid}</b></div><div><small>Balance</small><b>{Number(account.balance ?? 0).toFixed(2)} {account.currency}</b></div><div><small>Open positions</small><b>{account.positions}</b></div><button className="secondary-btn" type="button" onClick={disconnect}>Disconnect</button></div>}
    </> : <>
      <p className="subtext">cTrader requires an Open API application registered with cTrader. The secure authorization-code exchange is not yet configured.</p>
      <div className="notice"><LockKeyhole size={17}/><span>Register your cTrader Open API app and configure its HTTPS redirect URL. Keep the client secret on a backend, never in browser code.</span></div>
      <div className="setting-row"><span><b>OAuth authorization</b><small>Backend token exchange still required</small></span><span className="tag neutral">NOT READY</span></div>
    </>}
  </section>;
}
