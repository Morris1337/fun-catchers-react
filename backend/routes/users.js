const express = require('express');
const { body, validationResult } = require('express-validator');
const { registerUser, loginUser, refreshToken } = require('../controllers/authController');
const { handleGetUsers, handleCreateUser, getUserById, getProfile, updateProfile, getWeightHistory, recordWeight,
  getBodyMeasurements, updateBodyMeasurements, getBodyMeasurementsHistory, recordBodyMeasurements} = require('../controllers/userController');


const router = express.Router();

// Регистрация пользователя
router.post(
  '/register',
  [
    body('username').notEmpty().withMessage('Username is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    registerUser(req, res);
  }
);

// Логин пользователя
router.post(
  '/login',
  [
    body('username').notEmpty().withMessage('Username is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    loginUser(req, res);
  }
);

// Получение всех пользователей
router.get('/', handleGetUsers);

// Получение профиля текущего пользователя
router.get('/profile', getProfile);

// Обновление профиля текущего пользователя
router.put('/profile', updateProfile);

// Получение одного пользователя по ID
router.get('/:id', getUserById);

// Создание нового пользователя
router.post('/', handleCreateUser);

router.post('/refresh-token', refreshToken);

router.get('/:id/weight-history', getWeightHistory);

router.post('/record-weight', recordWeight);

router.get('/:id/body-measurements', getBodyMeasurements);

router.post('/update-body-measurements', updateBodyMeasurements);

router.get('/:id/body-measurements-history', getBodyMeasurementsHistory);

router.post('/record-body-measurements', recordBodyMeasurements);

// router.post('/update-weight', updateWeight);


module.exports = router;
