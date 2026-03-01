const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config');
const { AppError } = require('./errors');

function authenticateToken(req, res, next) {
  const authorization = req.headers.authorization;
  if (!authorization || !authorization.startsWith('Bearer ')) {
    return next(new AppError(401, 'Missing or invalid Authorization header'));
  }

  const token = authorization.slice(7);
  try {
    const payload = jwt.verify(token, jwtSecret);
    req.user = {
      id: payload.id,
      username: payload.username,
      role: payload.role
    };
    return next();
  } catch (error) {
    return next(new AppError(401, 'Invalid or expired token'));
  }
}

module.exports = {
  authenticateToken
};
