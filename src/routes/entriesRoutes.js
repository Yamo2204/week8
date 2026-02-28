const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const entryModel = require('../models/entryModel');

const router = express.Router();

router.use(authenticateToken);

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

router.put('/:id', async (req, res, next) => {
  try {
    const entryId = Number(req.params.id);
    if (Number.isNaN(entryId)) {
      return res.status(400).json({ message: 'Invalid entry id' });
    }

    const updated = await entryModel.updateEntry(entryId, req.user, req.body);
    if (!updated) {
      return res.status(404).json({ message: 'Entry not found or not allowed' });
    }

    return res.json(updated);
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const entryId = Number(req.params.id);
    if (Number.isNaN(entryId)) {
      return res.status(400).json({ message: 'Invalid entry id' });
    }

    const deleted = await entryModel.deleteEntry(entryId, req.user);
    if (!deleted) {
      return res.status(404).json({ message: 'Entry not found or not allowed' });
    }

    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
