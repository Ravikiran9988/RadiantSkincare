const jwt = require('jsonwebtoken');

/**
 * Authenticates either a patient ('user') or a clinician ('doctor').
 * Sets req.auth = { id, role }.
 */
module.exports = function authenticateAny(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authorization token missing or malformed' });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return res.status(500).json({ message: 'Server authentication configuration error' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, secret);
    if (!decoded.id || (decoded.role !== 'user' && decoded.role !== 'doctor')) {
      return res.status(401).json({ message: 'Invalid token claims' });
    }
    req.auth = { id: decoded.id, role: decoded.role };
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired' });
    }
    return res.status(401).json({ message: 'Invalid token' });
  }
};
