const mongoose = require('mongoose');
const { body, validationResult } = require('express-validator');

/**
 * Middleware to validate that req.params.id is a valid MongoDB ObjectId.
 */
exports.validateObjectId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid issue ID format'
    });
  }
  return next();
};

/**
 * Shared optional field rules for description, priority, and status.
 */
const optionalIssueFields = [
  body('description')
    .optional({ values: 'undefined' })
    .isString()
    .withMessage('Description must be a string')
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),

  body('priority')
    .optional({ values: 'undefined' })
    .isIn(['Low', 'Medium', 'High'])
    .withMessage('Priority must be Low, Medium, or High'),

  body('status')
    .optional({ values: 'undefined' })
    .isIn(['Open', 'In Progress', 'Resolved'])
    .withMessage('Status must be Open, In Progress, or Resolved')
];

/**
 * Validation rules for creating a new issue (title is required).
 */
exports.createIssueValidationRules = [
  body('title')
    .exists({ values: 'null' })
    .withMessage('Title is required')
    .isString()
    .withMessage('Title must be a string')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 120 })
    .withMessage('Title cannot exceed 120 characters'),
  ...optionalIssueFields
];

/**
 * Validation rules for updating an existing issue (supports partial updates).
 */
exports.updateIssueValidationRules = [
  body('title')
    .optional({ values: 'undefined' })
    .isString()
    .withMessage('Title must be a string')
    .trim()
    .notEmpty()
    .withMessage('Title cannot be empty')
    .isLength({ max: 120 })
    .withMessage('Title cannot exceed 120 characters'),
  ...optionalIssueFields
];

/**
 * Middleware to check express-validator results.
 * Returns 400 with structured details if validation fails.
 */
exports.validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      details: errors.array().map((err) => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  return next();
};
