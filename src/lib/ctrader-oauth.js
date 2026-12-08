/**
 * cTrader OAuth helper.
 * The authorization-code exchange MUST happen on a trusted backend.
 * Never put the cTrader client secret in browser code or Git.
 */
export function getCTraderAuthorizationUrl({ clientId, redirectUri, state }) {
  if (!clientId || !redirectUri || !state) throw new Error('cTrader client ID, redirect URI and state are required.');
  const url = new URL('https://id.ctrader.com/my/settings/openapi/grantingaccess/');
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('scope', 'trading');
  url.searchParams.set('state', state);
  return url.toString();
}

export function readCTraderCallback(search = window.location.search) {
  const params = new URLSearchParams(search);
  const error = params.get('error');
  if (error) throw new Error(params.get('error_description') || error);
  const code = params.get('code');
  const state = params.get('state');
  if (!code || !state) throw new Error('Missing cTrader authorization code or state.');
  return { code, state };
}
