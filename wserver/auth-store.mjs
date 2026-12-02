export function createAuthStore(pool) {
  if (!pool) {
    // The JSON user store is used only by isolated tests.
    const sessions = new Map(), verification = new Map();
    let pending = Promise.resolve();
    return {
      async findSession(key) { return sessions.get(key); },
      async saveSession(key, session) { sessions.set(key, session); },
      async updateSession(key, passwordDigest) {
        const session = sessions.get(key);
        if (session) session.passwordDigest = passwordDigest;
      },
      async deleteSession(key) { sessions.delete(key); },
      async verification(selector, change) {
        const result = pending.then(async () => {
          const key = selector.email ? JSON.stringify([selector.purpose, selector.email]) :
            [...verification.keys()].find(key => {
              const row = verification.get(key);
              return row.purpose === selector.purpose && row[selector.field] === selector.hash;
            });
          const row = verification.get(key) || (selector.email ? { ...selector, state: {} } : null);
          const outcome = await change(row && structuredClone(row));
          if (outcome.remove) verification.delete(key);
          if (outcome.save) verification.set(key, outcome.save);
          return outcome.value;
        });
        pending = result.catch(() => {});
        return result;
      },
      async prune(now) {
        for (const [key, session] of sessions) if (session.expires <= now) sessions.delete(key);
        for (const [key, row] of verification) if (row.expires <= now) verification.delete(key);
      },
    };
  }
  return {
    async findSession(key) {
      const { rows } = await pool.query(
        'SELECT user_id AS "userId", password_digest AS "passwordDigest", expires FROM public.auth_session WHERE token_hash=$1',
        [key],
      );
      return rows[0];
    },
    async saveSession(key, session, db = pool) {
      await db.query('INSERT INTO public.auth_session (token_hash,user_id,password_digest,expires) VALUES ($1,$2,$3,$4)',
        [key, session.userId, session.passwordDigest, session.expires]);
    },
    async updateSession(key, passwordDigest, db = pool) {
      await db.query('UPDATE public.auth_session SET password_digest=$2 WHERE token_hash=$1', [key, passwordDigest]);
    },
    async deleteSession(key) {
      await pool.query('DELETE FROM public.auth_session WHERE token_hash=$1', [key]);
    },
    async verification(selector, change) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const { purpose, email } = selector;
        if (email) {
          await client.query(
            'INSERT INTO public.auth_verification (purpose,email) VALUES ($1,$2) ON CONFLICT (purpose,email) DO UPDATE SET email=EXCLUDED.email',
            [purpose, email],
          );
        }
        const filter = email ? 'email' : selector.field === 'challengeHash' ? 'challenge_hash' : 'grant_hash';
        const { rows } = await client.query(
          'SELECT purpose, email, challenge_hash AS "challengeHash", grant_hash AS "grantHash", expires, state ' +
          'FROM public.auth_verification WHERE purpose=$1 AND ' + filter + '=$2 FOR UPDATE',
          [purpose, email || selector.hash],
        );
        const row = rows[0];
        const outcome = await change(row, client);
        if (outcome.remove) await client.query('DELETE FROM public.auth_verification WHERE purpose=$1 AND email=$2', [row.purpose, row.email]);
        if (outcome.save) {
          const { challengeHash, grantHash, expires, state } = outcome.save;
          await client.query(
            'UPDATE public.auth_verification SET challenge_hash=$3, grant_hash=$4, expires=$5, state=$6 WHERE purpose=$1 AND email=$2',
            [row.purpose, row.email, challengeHash, grantHash, expires, state],
          );
        }
        await client.query('COMMIT');
        return outcome.value;
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    },
    async prune(now) {
      await pool.query('DELETE FROM public.auth_session WHERE expires <= $1', [now]);
      await pool.query('DELETE FROM public.auth_verification WHERE expires <= $1', [now]);
    },
  };
}
