const jwt = require('jsonwebtoken');

// Simple authentication middleware for admin routes
const authenticateAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  const token = authHeader.substring(7);

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token.' });
  }
};

// For demo purposes, you can bypass auth by setting a header
const demoAuth = (req, res, next) => {
  // In production, remove this and use proper authentication
  if (req.headers['x-demo-admin'] === 'true') {
    req.admin = { id: 1, role: 'admin' };
    return next();
  }
  return authenticateAdmin(req, res, next);
};

const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(403).json({ message: 'ไม่มีสิทธิ์เข้าถึง (No Token)' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'YOUR_SECRET_KEY', (err, decoded) => {
    if (err) {
      return res.status(401).json({ message: 'เซสชันหมดอายุ กรุณาล็อกอินใหม่' });
    }
    req.userId = decoded.userId;
    next();
  });
};

module.exports = { authenticateAdmin, demoAuth, verifyToken };