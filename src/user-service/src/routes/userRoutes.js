const express = require('express');
const User = require('../models/User');
const { authenticate, authorize } = require('../middleware/auth');
const router = express.Router();
router.get('/me', authenticate, async (req, res, next) => {
  try { const user = await User.findById(req.user.id).select('-password'); res.json(user); } catch (error) { next(error); }
});
router.get('/', authenticate, authorize('admin'), async (req, res, next) => {
  try { res.json(await User.find().select('-password').sort('-createdAt')); } catch (error) { next(error); }
});
module.exports = router;
