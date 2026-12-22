const jwt = require('jsonwebtoken');

const sign = (u) => jwt.sign({ id: u.id, username: u.username }, process.env.JWT_SECRET, { expiresIn: '30d' });

function requireAuth(req, res, next) {
  const h = req.headers.authorization || '';
  try {
    const p = jwt.verify(h.replace('Bearer ', ''), process.env.JWT_SECRET);
    req.user = { id: p.id, username: p.username };
    next();
  } catch {
    res.status(401).json({ error: 'Please sign in again' });
  }
}

module.exports = { sign, requireAuth };
