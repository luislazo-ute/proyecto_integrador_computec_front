const base = process.env.API_BASE || 'http://127.0.0.1:5173/api';

async function jsonOrText(res) {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

async function main() {
  const loginRes = await fetch(`${base}/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'admin123' }),
  });

  if (!loginRes.ok) {
    throw new Error(`login ${loginRes.status}: ${await loginRes.text()}`);
  }

  const login = await jsonOrText(loginRes);
  const token = login.access_token;

  const usersRes = await fetch(`${base}/usuario`, {
    headers: { authorization: `Bearer ${token}` },
  });
  if (!usersRes.ok) {
    throw new Error(`usuarios ${usersRes.status}: ${await usersRes.text()}`);
  }

  const users = await jsonOrText(usersRes);
  const first = Array.isArray(users) ? users[0] : null;
  if (!first?._id) throw new Error('no users returned or missing _id');

  const oneRes = await fetch(`${base}/usuario/${first._id}`, {
    headers: { authorization: `Bearer ${token}` },
  });
  if (!oneRes.ok) {
    throw new Error(`usuario/:id ${oneRes.status}: ${await oneRes.text()}`);
  }

  const one = await jsonOrText(oneRes);
  console.log('OK', {
    base,
    firstUserId: first._id,
    firstUserUsername: first.username,
    fetchedId: one._id,
  });
}

main().catch((e) => {
  console.error(e?.stack || String(e));
  process.exit(1);
});
