import ApiError from '../utils/ApiError.js';

export function notFound(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(error, _req, res, _next) {
  let status = error.statusCode || 500;
  let message = error.message || 'An unexpected server error occurred.';
  let details = error.details;
  if (error.name === 'ValidationError') {
    status = 400;
    message = 'Please check the submitted information.';
    details = Object.values(error.errors).map(item => ({ field: item.path, message: item.message }));
  } else if (error.code === 11000) {
    status = 409;
    message = 'An account with this email already exists.';
  } else if (error.name === 'CastError') {
    status = 400;
    message = 'The requested ID is invalid.';
  } else if (error.name === 'MulterError') {
    status = 400;
    message = error.code === 'LIMIT_FILE_SIZE' ? 'Image must be 2 MB or smaller.' : 'The image upload could not be processed.';
  }
  if (status >= 500) console.error(error);
  return res.status(status).json({ success: false, message, ...(details ? { errors: details } : {}) });
}
