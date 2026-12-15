const headers = { 'X-HackFusion-Client': 'browser', Accept: 'application/json' };
let refreshing;

async function request(path, { method = 'GET', body } = {}) {
  const response = await fetch('/api' + path, {
    method,
    credentials: 'same-origin',
    headers: body === undefined ? headers : { ...headers, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = data?.error === 'Request failed' ? null : data?.error;
    const error = new Error(message || 'The request could not be completed.');
    error.status = response.status;
    error.issues = data?.issues;
    throw error;
  }
  if (data === null) throw new Error('The HackFusion API is unavailable.');
  return data;
}

function refresh() {
  if (!refreshing) {
    const run = () => request('/auth/refresh', { method: 'POST' });
    refreshing = (navigator.locks ? navigator.locks.request('hackfusion-session', run) : run())
      .finally(() => { refreshing = undefined; });
  }
  return refreshing;
}

export async function api(path, options = {}) {
  try {
    return await request(path, options);
  } catch (error) {
    if (error.status !== 401 || options.refresh === false) throw error;
    await refresh();
    return request(path, options);
  }
}

export const authApi = (action, body) => api('/auth/' + action, { method: 'POST', body, refresh: false });

export function linkToken() {
  const fragment = new URLSearchParams(location.hash.slice(1));
  return fragment.get('token_hash') || new URLSearchParams(location.search).get('token_hash') || '';
}
