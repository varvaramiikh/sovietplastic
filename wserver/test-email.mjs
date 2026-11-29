import assert from 'node:assert/strict';

export async function registerTestAccount(base, account, mail) {
  process.env.SMTP_USER = 'test@example.invalid';
  process.env.SMTP_PASS = 'test-only';
  let message;
  mail.sendMail = async value => { message = value; return {}; };
  const call = async (action, body) => {
    const response = await fetch(base + '/api/auth/' + action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return { status: response.status, data: await response.json(), cookie: response.headers.get('set-cookie')?.split(';')[0] };
  };
  const start = await call('register/start', { email: account.email });
  assert.equal(start.status, 200, JSON.stringify(start.data));
  const checked = await call('register/verify', { challengeId: start.data.challengeId, code: message.text.match(/\d{6}/)[0] });
  assert.equal(checked.status, 200, JSON.stringify(checked.data));
  return call('register', { ...account, verificationToken: checked.data.verificationToken });
}
