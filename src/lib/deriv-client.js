const REST_BASE = 'https://api.derivws.com';
const APP_ID = '35beCbYzxF8r2ROD7Sy3d';

export class DerivClient {
  constructor() {
    this.appId = APP_ID;
    this.token = '';
    this.socket = null;
    this.pending = new Map();
    this.nextId = 1;
  }

  async rest(path, method = 'GET') {
    const response = await fetch(`${REST_BASE}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Deriv-App-ID': this.appId,
        'Content-Type': 'application/json'
      }
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(body?.errors?.[0]?.message || body?.error?.message || `Deriv request failed (${response.status})`);
    }
    return body;
  }

  async authorize(token, requestedMode = 'demo') {
    if (!token?.trim()) throw new Error('Enter your Deriv Personal Access Token.');
    this.token = token.trim();
    const result = await this.rest('/trading/v1/options/accounts');
    const accounts = Array.isArray(result?.data) ? result.data :
      Array.isArray(result?.data?.accounts) ? result.data.accounts :
      Array.isArray(result?.accounts) ? result.accounts : [];
    if (!accounts.length) throw new Error('No Deriv trading accounts were returned. Check that your token has the trade permission.');

    const wanted = requestedMode === 'real' ? 'real' : 'demo';
    const account = accounts.find(item => {
      const type = String(item.account_type || item.type || item.landing_company_short || '').toLowerCase();
      return wanted === 'demo' ? (type.includes('demo') || type.includes('virtual')) : (type.includes('real') || type.includes('financial'));
    }) || (wanted === 'demo' ? accounts.find(item => item.is_virtual || item.is_demo) : null);
    if (!account) throw new Error(`No ${wanted} account found for this token. Select a ${wanted} account or use a matching token.`);

    const accountId = account.account_id || account.id || account.loginid;
    if (!accountId) throw new Error('Deriv returned an account without an account ID.');
    const otp = await this.rest(`/trading/v1/options/accounts/${encodeURIComponent(accountId)}/otp`, 'POST');
    const wsUrl = otp?.data?.url;
    if (!wsUrl) throw new Error('Deriv did not return an authenticated WebSocket URL.');
    await this.connectSocket(wsUrl);
    return { account_id: accountId, loginid: account.loginid || accountId, currency: account.currency || '—' };
  }

  connectSocket(url) {
    return new Promise((resolve, reject) => {
      const socket = new WebSocket(url);
      this.socket = socket;
      const timeout = setTimeout(() => { socket.close(); reject(new Error('Deriv WebSocket connection timed out.')); }, 15000);
      socket.onopen = () => { clearTimeout(timeout); resolve(); };
      socket.onerror = () => { clearTimeout(timeout); reject(new Error('Could not open the authenticated Deriv WebSocket.')); };
      socket.onmessage = event => {
        let message;
        try { message = JSON.parse(event.data); } catch { return; }
        if (message.req_id && this.pending.has(message.req_id)) {
          const pending = this.pending.get(message.req_id);
          this.pending.delete(message.req_id);
          clearTimeout(pending.timeout);
          message.error ? pending.reject(new Error(message.error.message || 'Deriv WebSocket error')) : pending.resolve(message);
        }
      };
      socket.onclose = () => {
        for (const pending of this.pending.values()) {
          clearTimeout(pending.timeout);
          pending.reject(new Error('Deriv WebSocket connection closed.'));
        }
        this.pending.clear();
      };
    });
  }

  request(payload) {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) return Promise.reject(new Error('Deriv is not connected.'));
    const req_id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => { this.pending.delete(req_id); reject(new Error('Deriv did not respond in time.')); }, 12000);
      this.pending.set(req_id, { resolve, reject, timeout });
      this.socket.send(JSON.stringify({ ...payload, req_id }));
    });
  }

  async getBalance() { return (await this.request({ balance: 1 })).balance; }
  async getPortfolio() { return (await this.request({ portfolio: 1 })).portfolio || { contracts: [] }; }

  disconnect() {
    for (const pending of this.pending.values()) { clearTimeout(pending.timeout); pending.reject(new Error('Disconnected.')); }
    this.pending.clear();
    this.socket?.close();
    this.socket = null;
    this.token = '';
  }
}
