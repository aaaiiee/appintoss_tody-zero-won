export async function registerPushToken() {
  const m = await import('@apps-in-toss/web-framework');
  const messaging = (m as unknown as { messaging?: { isSupported: () => boolean; getToken: () => Promise<string> } }).messaging;
  if (!messaging || messaging.isSupported() !== true) return;
  const token = await messaging.getToken();
  await fetch('/api/push/register', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${localStorage.getItem('jwt')}`,
    },
    body: JSON.stringify({ token }),
  });
}
