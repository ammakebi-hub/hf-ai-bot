const WS_URL = 'wss://ws.derivws.com/websockets/v3';

export class DerivClient {
  constructor(appId) {
    if (!appId) throw new Error('Set a Deriv application ID before connecting.');
    this.appId = String(appId);
    this.socket = null;
    this.pending = new Map();
    this.nextId = 1;
    this.authorized = false;
  }

  connect() {
    if (this.socket?.readyState === WebSocket.OPEN) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const socket = new WebSocket(`${WS_URL}?app_id=${encodeURIComponent(this.appId)}`);
      this.socket = socket;
      const timeout = setTimeout(() => reject(new Error('Deriv connection timed out.')), 12000);
      socket.onopen = () => { clearTimeout(timeout); resolve(); };
      socket.onerror = () => { clearTimeout(timeout); reject(new Error('Could not connect to Deriv. Check your internet connection and app ID.')); };
      socket.onmessage = event => {
        let message;
        try { message = JSON.parse(event.data); } catch { return; }
        if (message.req_id && this.pending.has(message.req_id)) {
          const { resolve: done, reject: fail } = this.pending.get(message.req_id);
          this.pending.delete(message.req_id);
          message.error ? fail(new Error(message.error.message || 'Deriv API error')) : done(message);
        }
      };
      socket.onclose = () => {
        this.authorized = false;
        for (const { reject: fail } of this.pending.values()) fail(new Error('Deriv connection closed.'));
        this.pending.clear();
      };
    });
  }

  request(payload) {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) return Promise.reject(new Error('Connect to Deriv first.'));
    const req_id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(req_id, { resolve, reject });
      this.socket.send(JSON.stringify({ ...payload, req_id }));
    });
  }

  async authorize(token) {
    if (!token?.trim()) throw new Error('Enter a Deriv API token.');
    await this.connect();
    const result = await this.request({ authorize: token.trim() });
    this.authorized = true;
    return result.authorize;
  }

  async getBalance() {
    this.requireAuth();
    return (await this.request({ balance: 1, subscribe: 1 })).balance;
  }

  async getPortfolio() {
    this.requireAuth();
    return (await this.request({ portfolio: 1 })).portfolio;
  }

  async getActiveSymbols() {
    return (await this.request({ active_symbols: 'brief', product_type: 'basic' })).active_symbols;
  }

  async getProposal({ symbol, contractType, amount, duration = 1, durationUnit = 't' }) {
    this.requireAuth();
    if (!symbol || !contractType || !(Number(amount) > 0)) throw new Error('A valid symbol, contract type and stake are required.');
    return (await this.request({
      proposal: 1, amount: Number(amount), basis: 'stake', contract_type: contractType,
      currency: 'USD', duration: Number(duration), duration_unit: durationUnit, symbol
    })).proposal;
  }

  async buy(proposalId, maximumPrice, confirmation) {
    this.requireAuth();
    if (confirmation !== 'CONFIRM LIVE ORDER') throw new Error('Live order confirmation missing.');
    if (!proposalId || !(Number(maximumPrice) > 0)) throw new Error('Invalid proposal or maximum price.');
    return (await this.request({ buy: proposalId, price: Number(maximumPrice) })).buy;
  }

  async sell(contractId, confirmation) {
    this.requireAuth();
    if (confirmation !== 'CONFIRM CLOSE') throw new Error('Close confirmation missing.');
    return (await this.request({ sell: Number(contractId), price: 0 })).sell;
  }

  requireAuth() {
    if (!this.authorized) throw new Error('Authorize your Deriv account first.');
  }

  disconnect() {
    this.authorized = false;
    this.pending.clear();
    this.socket?.close();
    this.socket = null;
  }
}
