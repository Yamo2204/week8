const express = require('express');
const { body, param } = require('express-validator');
const { authenticateToken } = require('../middleware/auth');
const userModel = require('../models/userModel');
const { AppError } = require('../middleware/errors');
const { handleValidationResult } = require('../middleware/validate');

const router = express.Router();

router.use(authenticateToken);

const updateUserValidation = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer').toInt(),
  body('username')
    .optional()
    .isString()
    .withMessage('username must be a string')
    .trim()
    .notEmpty()
    .withMessage('username cannot be empty')
    .isLength({ min: 3, max: 50 })
    .withMessage('username must be between 3 and 50 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('username can contain only letters, numbers, and underscores')
    .escape(),
  body('password')
    .optional()
    .isString()
    .withMessage('password must be a string')
    .isLength({ min: 6, max: 72 })
    .withMessage('password must be between 6 and 72 characters'),
  body().custom((payload) => {
    const keys = Object.keys(payload || {});
    const hasUpdatableField = ['username', 'password'].some((key) => keys.includes(key));
    if (!hasUpdatableField) {
      throw new Error('At least one field is required: username or password');
    }
    return true;
  }),
  handleValidationResult
];

router.put('/:id', updateUserValidation, async (req, res, next) => {
  try {
    const targetUserId = req.params.id;

    const updated = await userModel.updateUser(targetUserId, req.user, req.body);
    if (!updated) {
      return next(new AppError(403, 'You can only update your own user info'));
    }

    return res.json(updated);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
