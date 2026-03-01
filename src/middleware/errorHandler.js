const { AppError } = require('./errors');

function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      message: err.message,
      ...(err.details ? { details: err.details } : {})
    });
  }

  if (err.message && err.message.includes('UNIQUE')) {
    return res.status(409).json({
      message: 'Username already exists'
    });
  }

  console.error(err);
  return res.status(500).json({
    message: 'Internal server error'
  });
}

module.exports = {
  errorHandler
};