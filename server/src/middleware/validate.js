import { AppError } from '../utils/errors.js';

// Runs a Zod schema against req.body or req.query and returns field-level details (SRS 5.3)
export const validate = (schema, target = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[target]);
  if (!result.success) {
    const details = {};
    for (const issue of result.error.issues) {
      const key = issue.path.join('.') || 'root';
      details[key] = issue.message;
    }
    return next(new AppError(400, 'VALIDATION_ERROR', 'Please check the submitted fields.', details));
  }
  req[target] = result.data;
  next();
};
