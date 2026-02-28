const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const userModel = require('../models/userModel');

const router = express.Router();

router.use(authenticateToken);

router.put('/:id', async (req, res, next) => {
  try {
    const targetUserId = Number(req.params.id);
    if (Number.isNaN(targetUserId)) {
      return res.status(400).json({ message: 'Invalid user id' });
    }

    const updated = await userModel.updateUser(targetUserId, req.user, req.body);
    if (!updated) {
      return res.status(403).json({ message: 'You can only update your own user info' });
    }

    return res.json(updated);
  } catch (error) {
    if (error.message && error.message.includes('UNIQUE')) {
      return res.status(409).json({ message: 'Username already exists' });
    }
    return next(error);
  }
});

module.exports = router;
