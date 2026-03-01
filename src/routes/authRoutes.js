const express = require('express');
const { body } = require('express-validator');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config');
const userModel = require('../models/userModel');
const { AppError } = require('../middleware/errors');
const { handleValidationResult } = require('../middleware/validate');

const router = express.Router();

const loginValidation = [
  body('username')
    .isString()
    .withMessage('username must be a string')
    .trim()
    .notEmpty()
    .withMessage('username is required')
    .isLength({ min: 3, max: 50 })
    .withMessage('username must be between 3 and 50 characters')
    .escape(),
  body('password')
    .isString()
    .withMessage('password must be a string')
    .notEmpty()
    .withMessage('password is required')
    .isLength({ min: 6, max: 72 })
    .withMessage('password must be between 6 and 72 characters'),
  handleValidationResult
];

router.post('/login', loginValidation, async (req, res, next) => {
  try {
    const { username, password } = req.body;

    const user = await userModel.findByUsername(username);
    if (!user) {
      return next(new AppError(401, 'Invalid credentials'));
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return next(new AppError(401, 'Invalid credentials'));
    }

    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        role: user.role
      },
      jwtSecret,
      { expiresIn: '1h' }
    );

    return res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role
      }
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
