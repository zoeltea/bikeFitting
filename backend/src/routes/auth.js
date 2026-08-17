const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');

router.post(
  '/register',
  [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Nama harus diisi'),
    body('email')
      .isEmail()
      .withMessage('Format email tidak valid'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password minimal 6 karakter')
  ],
  authController.register
);

router.post('/login', authController.login);
router.get('/me', auth, authController.getMe);

module.exports = router;