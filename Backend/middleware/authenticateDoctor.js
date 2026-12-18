const jwt = require('jsonwebtoken');

module.exports = function authenticateDoctor(req, res, next) {
  const authHeader = req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token, authorization denied' });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return res.status(500).json({ message: 'Server authentication configuration error' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, secret);
    if (decoded.role && decoded.role !== 'doctor') {
      return res.status(403).json({ message: 'Forbidden: doctor access required' });
    }
    if (!decoded.role || !decoded.id) {
      return res.status(401).json({ message: 'Invalid token claims' });
    }

    req.doctorId = decoded.id;
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired' });
    }
    return res.status(401).json({ message: 'Token is not valid' });
  }
};
