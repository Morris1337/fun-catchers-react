const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('../controllers/authController');

// Маршрут для регистрации
router.post('/register', registerUser);

// Маршрут для авторизации
router.post('/login', loginUser);

module.exports = router;
