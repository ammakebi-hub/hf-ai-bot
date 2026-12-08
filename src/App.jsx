import React, { useMemo, useState } from 'react';
import { Activity, ArrowDownRight, ArrowUpRight, Bot, Cable, ChartNoAxesCombined, CircleHelp, Gauge, LayoutDashboard, LockKeyhole, Menu, Settings, ShieldCheck, Wallet, X } from 'lucide-react';

const initialMarkets = [
  { symbol: 'Volatility 75 Index', broker: 'Deriv', price: '—', change: 'Waiting for connection', tone: 'muted' },
  { symbol: 'Volatility 50 Index', broker: 'Deriv', price: '—', change: 'Waiting for connection', tone: 'muted' },
  { symbol: 'EURUSD', broker: 'cTrader', price: '—', change: 'Waiting for connection', tone: 'muted' },
  { symbol: 'XAUUSD', broker: 'cTrader', price: '—', change: 'Waiting for connection', tone: 'muted' }
];

export default function App() {
  const [page, setPage] = useState('Overview');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [broker, setBroker] = useState('Deriv');
  const [mode, setMode] = useState('Demo');
  const [armed, setArmed] = useState(false);
  const [risk, setRisk] = useState('0.5');
  const [maxTrades, setMaxTrades] = useState('3');
  const [timeframe, setTimeframe] = useState('M1');
  const [notice, setNotice] = useState('Connect a broker to load live prices and account data.');
  const nav = [
    { name: 'Overview', icon: LayoutDashboard },
    { name: 'Broker connections', icon: Cable },
    { name: 'Markets', icon: ChartNoAxesCombined },
    { name: 'Strategy', icon: Bot },
    { name: 'Risk controls', icon: ShieldCheck },
    { name: 'Settings', icon: Settings }
  ];
  const pageTitle = useMemo(() => page, [page]);

  function changePage(name) {
    setPage(name);
    setMobileOpen(false);
  }

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Bot size={22}/></div><div><strong>HF AI BOT</strong><small>TRADING TERMINAL</small></div><button className="close-nav" onClick={() => setMobileOpen(false)}><X size={20}/></button></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>{nav.map(({name, icon: Icon}) => <button key={name} className={page === name ? 'nav-item active' : 'nav-item'} onClick={() => changePage(name)}><Icon size={18}/><span>{name}</span></button>)}</nav>
      <div className="sidebar-bottom"><div className="secure-note"><LockKeyhole size={17}/><span><b>Private by design</b><small>Broker credentials should never be shared in chat or committed to GitHub.</small></span></div><small className="version">HF AI BOT · FOUNDATION 1.0</small></div>
    </aside>
    {mobileOpen && <button className="scrim" onClick={() => setMobileOpen(false)} aria-label="Close menu"/>}
    <main className="main">
      <header className="topbar"><button className="menu-btn" onClick={() => setMobileOpen(true)}><Menu size={21}/></button><div className="crumb">HF AI BOT <span>/</span> {pageTitle}</div><div className="top-right"><span className="status-dot"/> <span>Offline</span><div className="avatar">HF</div></div></header>
      <div className="content">
        <div className="welcome"><div><div className="eyebrow">AUTONOMOUS TRADING WORKSPACE</div><h1>{page === 'Overview' ? 'Trading overview' : page}</h1><p>Connect your broker to begin receiving live account and market data.</p></div><div className="session-pill"><span className="status-dot"/> Broker not connected</div></div>
        {page === 'Overview' && <>
          <div className="stats-grid">
            <Stat icon={Wallet} label="Account balance" value="—" foot="Connect broker to sync"/>
            <Stat icon={Activity} label="Open positions" value="0" foot="No live positions loaded"/>
            <Stat icon={Gauge} label="Today's P/L" value="—" foot="Awaiting account data"/>
            <Stat icon={ShieldCheck} label="Risk status" value="Protected" foot="Live trading is disabled"/>
          </div>
          <section className="panel bot-panel"><div className="panel-head"><div><div className="eyebrow">EXECUTION CONTROL</div><h2>HF AI execution engine</h2></div><span className="tag neutral">NOT CONNECTED</span></div>
            <div className="engine-row"><div className="engine-icon"><Bot size={25}/></div><div className="engine-copy"><b>Automatic trading</b><small>Trading stays disabled until a broker is connected and live mode is deliberately enabled.</small></div><button className={armed ? 'toggle on' : 'toggle'} onClick={() => {setArmed(false); setNotice('Execution remains disabled until a broker connection and safety checks are implemented.')}} aria-label="Execution toggle"><span/></button></div>
            <div className="control-grid"><label>Broker<select value={broker} onChange={e => setBroker(e.target.value)}><option>Deriv</option><option>cTrader</option></select></label><label>Account mode<select value={mode} onChange={e => setMode(e.target.value)}><option>Demo</option><option>Live</option></select></label><label>Scalping timeframe<select value={timeframe} onChange={e => setTimeframe(e.target.value)}><option>M1</option><option>M5</option></select></label></div>
            <div className="notice"><CircleHelp size={17}/><span>{notice}</span></div>
            <button className="primary-btn" onClick={() => changePage('Broker connections')}>Connect {broker} <ArrowUpRight size={16}/></button>
          </section>
          <section className="panel"><div className="panel-head"><div><div className="eyebrow">MARKET WATCH</div><h2>Selected markets</h2></div><button className="text-btn" onClick={() => changePage('Markets')}>View markets <ArrowUpRight size={15}/></button></div><div className="market-list">{initialMarkets.map(m => <div className="market-row" key={m.symbol}><div className="market-symbol"><b>{m.symbol}</b><small>{m.broker}</small></div><div className="market-price">{m.price}<small>{m.change}</small></div><span className="muted-tag">NO FEED</span></div>)}</div></section>
        </>}
        {page === 'Broker connections' && <section className="panel page-panel"><div className="eyebrow">ACCOUNT LINKING</div><h2>Connect a broker</h2><p className="subtext">Choose a supported broker. This foundation screen does not yet authenticate or place orders.</p><div className="broker-cards"><BrokerCard name="Deriv" detail="Synthetic indices and supported CFDs" onClick={() => {setBroker('Deriv');setNotice('Deriv selected. OAuth/API connection flow still needs to be configured.')}}/><BrokerCard name="cTrader" detail="Forex, metals and supported CFDs" onClick={() => {setBroker('cTrader');setNotice('cTrader selected. OAuth app credentials and redirect URL are required.')}}/></div><div className="notice"><LockKeyhole size={17}/><span>Never paste broker passwords, API tokens or access keys into this dashboard source code or GitHub.</span></div></section>}
        {page === 'Markets' && <section className="panel page-panel"><div className="eyebrow">WATCHLIST</div><h2>Markets</h2><p className="subtext">Live quotes will appear after the relevant broker data connection is implemented.</p><div className="market-list">{initialMarkets.map(m => <div className="market-row" key={m.symbol}><div className="market-symbol"><b>{m.symbol}</b><small>{m.broker}</small></div><div className="market-price">—<small>Not connected</small></div><span className="muted-tag">OFFLINE</span></div>)}</div></section>}
        {page === 'Strategy' && <section className="panel page-panel"><div className="eyebrow">SIGNAL CONFIGURATION</div><h2>M1 / M5 scalping</h2><p className="subtext">Strategy controls are configuration only. No signals are fabricated while market data is unavailable.</p><div className="control-grid"><label>Timeframe<select value={timeframe} onChange={e => setTimeframe(e.target.value)}><option>M1</option><option>M5</option></select></label><label>Signal style<select><option>Trend + pullback</option><option>Breakout confirmation</option><option>Price action</option></select></label><label>Markets<select><option>Forex + Gold + Deriv synthetics</option><option>Forex + Gold</option><option>Deriv synthetics</option></select></label></div><div className="notice"><CircleHelp size={17}/><span>Strategy signals require a real-time price feed and tested execution adapter before they can be trusted.</span></div></section>}
        {page === 'Risk controls' && <section className="panel page-panel"><div className="eyebrow">ACCOUNT PROTECTION</div><h2>Risk controls</h2><p className="subtext">Suggested conservative starting limits. These settings do not execute or guarantee risk protection until server-side enforcement is added.</p><div className="control-grid"><label>Risk per trade (%)<input value={risk} onChange={e => setRisk(e.target.value)} inputMode="decimal"/></label><label>Maximum open trades<input value={maxTrades} onChange={e => setMaxTrades(e.target.value)} inputMode="numeric"/></label><label>Daily loss limit (%)<input defaultValue="2" inputMode="decimal"/></label></div><div className="notice"><ShieldCheck size={17}/><span>Live mode must remain locked until stop-loss validation, position sizing, max-loss enforcement and emergency shutdown are tested.</span></div></section>}
        {page === 'Settings' && <section className="panel page-panel"><div className="eyebrow">PREFERENCES</div><h2>Settings</h2><div className="setting-row"><span><b>Interface</b><small>Responsive dark trading dashboard</small></span><span className="tag green">READY</span></div><div className="setting-row"><span><b>Execution environment</b><small>Broker adapters not configured</small></span><span className="tag neutral">OFFLINE</span></div><div className="setting-row"><span><b>AI analysis</b><small>Requires a configured model endpoint</small></span><span className="tag neutral">NOT SET</span></div></section>}
        <footer>HF AI BOT <span>·</span> Demo-first foundation <span>·</span> No simulated account data</footer>
      </div>
    </main>
  </div>;
}

function Stat({icon: Icon, label, value, foot}) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><Icon size={18}/></div><strong>{value}</strong><small>{foot}</small></div>;
}
function BrokerCard({name, detail, onClick}) {
  return <button className="broker-card" onClick={onClick}><div className="broker-logo">{name === 'Deriv' ? 'D' : 'cT'}</div><div><b>{name}</b><small>{detail}</small></div><ArrowUpRight size={18}/></button>;
}