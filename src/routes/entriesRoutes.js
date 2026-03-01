const express = require('express');
const { body, param } = require('express-validator');
const { authenticateToken } = require('../middleware/auth');
const entryModel = require('../models/entryModel');
const { AppError } = require('../middleware/errors');
const { handleValidationResult } = require('../middleware/validate');

const router = express.Router();

router.use(authenticateToken);

const entryIdValidation = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer').toInt(),
  handleValidationResult
];

const updateEntryValidation = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer').toInt(),
  body('title')
    .optional()
    .isString()
    .withMessage('title must be a string')
    .trim()
    .notEmpty()
    .withMessage('title cannot be empty')
    .isLength({ max: 120 })
    .withMessage('title must be at most 120 characters')
    .escape(),
  body('content')
    .optional()
    .isString()
    .withMessage('content must be a string')
    .trim()
    .notEmpty()
    .withMessage('content cannot be empty')
    .isLength({ max: 2000 })
    .withMessage('content must be at most 2000 characters')
    .escape(),
  body('sleep_hours')
    .optional()
    .isFloat({ min: 0, max: 24 })
    .withMessage('sleep_hours must be a number between 0 and 24')
    .toFloat(),
  body().custom((payload) => {
    const keys = Object.keys(payload || {});
    const hasUpdatableField = ['title', 'content', 'sleep_hours'].some((key) => keys.includes(key));
    if (!hasUpdatableField) {
      throw new Error('At least one field is required: title, content, or sleep_hours');
    }
    return true;
  }),
  handleValidationResult
];

router.get('/', async (req, res, next) => {
  try {
    const entries = await entryModel.listEntriesByAccess(req.user);
    return res.json(entries);
  } catch (error) {
    return next(error);
  }
});

router.get('/stats', async (req, res, next) => {
  try {
    const stats = await entryModel.getEntryStats(req.user);
    return res.json(stats);
  } catch (error) {
    return next(error);
  }
});

router.put('/:id', updateEntryValidation, async (req, res, next) => {
  try {
    const entryId = req.params.id;

    const updated = await entryModel.updateEntry(entryId, req.user, req.body);
    if (!updated) {
      return next(new AppError(404, 'Entry not found or not allowed'));
    }

    return res.json(updated);
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id', entryIdValidation, async (req, res, next) => {
  try {
    const entryId = req.params.id;

    const deleted = await entryModel.deleteEntry(entryId, req.user);
    if (!deleted) {
      return next(new AppError(404, 'Entry not found or not allowed'));
    }

    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
