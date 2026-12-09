import { validationResult } from 'express-validator';
import { sendError } from '../utils/apiResponse.js';

export function validateRequest(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const formattedErrors = result.array().map((err) => ({
    field: err.path || err.param,
    message: err.msg,
  }));

  return sendError(res, {
    statusCode: 400,
    message: formattedErrors[0]?.message || 'Invalid request parameters',
    errors: formattedErrors,
  });
}
