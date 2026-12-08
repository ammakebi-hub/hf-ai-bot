import React, { useEffect, useRef, useState } from 'react';
import { DerivClient } from './lib/deriv-client.js';
import { Cable, CircleAlert, CircleCheck, LoaderCircle, LockKeyhole } from 'lucide-react';

export default function BrokerConnect({ broker }) {
  const [token, setToken] = useState('');
  const [status, setStatus] = useState('Not connected');
  const [busy, setBusy] = useState(false);
  const [account, setAccount] = useState(null);
  const [error, setError] = useState('');
  const client = useRef(null);
  const appId = import.meta.env.VITE_DERIV_APP_ID;

  useEffect(() => () => client.current?.disconnect(), []);

  async function connectDeriv(event) {
    event.preventDefault();
    setBusy(true); setError(''); setAccount(null); setStatus('Connecting…');
    try {
      if (!appId) throw new Error('Deriv app ID is not configured. Add VITE_DERIV_APP_ID to your deployment environment.');
      const api = new DerivClient(appId);
      client.current?.disconnect();
      client.current = api;
      const auth = await api.authorize(token);
      const balance = await api.getBalance();
      const portfolio = await api.getPortfolio();
      setAccount({ loginid: auth.loginid, currency: auth.currency, balance: balance.balance, positions: portfolio.contracts?.length ?? 0 });
      setStatus('Connected to Deriv');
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
      <p className="subtext">Connect with a Deriv API token. The token is used in this browser session only and is not sent to the HF AI Bot backend.</p>
      <form onSubmit={connectDeriv} className="connect-form">
        <label>Deriv API token
          <input type="password" autoComplete="off" value={token} onChange={e => setToken(e.target.value)} placeholder="Paste a token with required permissions" required disabled={busy || !!account}/>
        </label>
        <div className="notice"><LockKeyhole size={17}/><span>Use a demo token first. Never share your token in chat or commit it to GitHub. Choose the minimum permissions needed.</span></div>
        <button className="primary-btn" type="submit" disabled={busy || !!account}>{busy ? <LoaderCircle size={16} className="spin"/> : <Cable size={16}/>} {busy ? 'Connecting…' : 'Connect Deriv'}</button>
      </form>
      <div className="connection-status"><span className={account ? 'status-dot online' : 'status-dot'}/>{status}</div>
      {error && <div className="error-note"><CircleAlert size={16}/>{error}</div>}
      {account && <div className="account-box"><div><small>Account</small><b>{account.loginid}</b></div><div><small>Balance</small><b>{Number(account.balance?.balance ?? 0).toFixed(2)} {account.currency}</b></div><div><small>Open contracts</small><b>{account.positions}</b></div><button className="secondary-btn" type="button" onClick={disconnect}>Disconnect</button></div>}
    </> : <>
      <p className="subtext">cTrader requires an Open API application registered with cTrader. The secure authorization-code exchange is not yet configured.</p>
      <div className="notice"><LockKeyhole size={17}/><span>Before connecting: register your cTrader Open API app, set its redirect URL, and configure client ID and secret as environment variables. The client secret must stay on the backend.</span></div>
      <div className="setting-row"><span><b>OAuth authorization</b><small>Backend token exchange still required</small></span><span className="tag neutral">NOT READY</span></div>
    </>}
  </section>;
}
