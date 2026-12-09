const { checkCredentials, signAdminToken, verifyAdminToken } = require('./_lib/auth');

module.exports = async function handler(req, res) {
  if (req.method === 'GET') {
    const session = verifyAdminToken(req);
    if (!session) {
      return res.status(401).json({ authenticated: false });
    }
    return res.status(200).json({ authenticated: true, username: session.sub });
  }

  if (req.method === 'POST') {
    const { username, password } = req.body || {};
    if (!checkCredentials(String(username || '').trim(), String(password || ''))) {
      return res.status(401).json({ error: 'Kullanıcı adı veya şifre hatalı.' });
    }
    const token = signAdminToken(String(username).trim());
    return res.status(200).json({ token, username: String(username).trim() });
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed' });
};
