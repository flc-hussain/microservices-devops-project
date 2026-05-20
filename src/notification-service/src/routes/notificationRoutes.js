const express = require('express');
const nodemailer = require('nodemailer');
const router = express.Router();
router.post('/email', async (req, res, next) => {
  try {
    const { to, subject, message } = req.body;
    if (!to || !subject || !message) return res.status(400).json({ message: 'to, subject, message are required' });
    if (process.env.NODE_ENV === 'production') {
      const transporter = nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: false, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } });
      await transporter.sendMail({ from: process.env.NOTIFICATION_FROM, to, subject, text: message });
    }
    res.status(202).json({ message: 'Notification accepted' });
  } catch (error) { next(error); }
});
module.exports = router;
