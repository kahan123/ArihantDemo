/** One way to reach the server: it returns data, or throws an Error with a sentence people can read. */
const KEY = 'arihant:token';
export const token = {
  get: () => localStorage.getItem(KEY),
  set: (value) => (value ? localStorage.setItem(KEY, value) : localStorage.removeItem(KEY)),
};

export async function api(method, path, body) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token.get() && { Authorization: `Bearer ${token.get()}` }) },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Can’t reach the shop. Check your connection and try again.');
  }
  const data = await response.json().catch(() => ({}));
  if (response.ok) return data;
  if (response.status === 401 && token.get()) window.dispatchEvent(new Event('arihant:signed-out'));
  throw Object.assign(new Error(data.message || 'That didn’t work. Try again.'), { status: response.status, data });
}
