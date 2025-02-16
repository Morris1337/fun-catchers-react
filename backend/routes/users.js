const express = require('express');
const multer = require('multer');
const pool = require('../db'); // Убедитесь, что путь к файлу `db.js` корректен
const fs = require('fs');
const path = require('path');
// const { authorizeRole } = require('../middleware/roleMiddleware')
const { body, validationResult } = require('express-validator');
const authenticateToken = require('../middleware/authenticateToken');
const { checkRoles } = require('../middleware/roleMiddleware');
const { registerUser, loginUser, forgotPassword } = require('../controllers/authController');
const { handleGetUsers, handleCreateUser, getUserById, getProfile, updateProfile, getWeightHistory, recordWeight,
  getBodyMeasurements, updateBodyMeasurements, getBodyMeasurementsHistory, recordBodyMeasurements,
  getUserNotifications,markNotificationAsRead, updateUserStats, updateUserRole, updateWeight,
  getLinkedAccounts, linkAccount, switchAccount} = require('../controllers/userController');
  const validateUserId = require('../middleware/validateUserId'); // ✅ Добавляем middleware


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
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    loginUser(req, res);
  }
);

// Настройка multer для загрузки файлов
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
      const uploadPath = path.join(__dirname, '..', 'uploads', 'avatars');
      if (!fs.existsSync(uploadPath)) {
          fs.mkdirSync(uploadPath, { recursive: true });
      }
      cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
      cb(null, `${Date.now()}-${file.originalname}`);
  },
});



const upload = multer({
  storage: storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // Ограничение: 2MB
  fileFilter: (req, file, cb) => {
      if (!file.mimetype.startsWith('image/')) {
          return cb(new Error("Можно загружать только изображения!"), false);
      }
      cb(null, true);
  }
});
// Загрузка аватарки
router.post('/upload-avatar', authenticateToken, upload.single('avatar'), async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: '❌ Пользователь не авторизован' });
    }

    if (!req.file) {
      return res.status(400).json({ message: "❌ Файл не загружен!" });
    }

    const userId = req.user.id;
    const avatarUrl = `/uploads/avatars/${req.file.filename}`;

    await pool.query('UPDATE users SET profile_picture = $1 WHERE id = $2', [avatarUrl, userId]);

    res.json({ message: '✅ Аватарка успешно загружена', avatarUrl });
  } catch (error) {
    console.error('❌ Ошибка при загрузке аватарки:', error);
    res.status(500).json({ message: 'Ошибка загрузки аватарки' });
  }
});
// Удаление аватарки (добавлена проверка авторизации)
router.delete('/delete-avatar', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await pool.query('SELECT profile_picture FROM users WHERE id = $1', [userId]);
    if (!user.rows[0]?.profile_picture) {
      return res.status(400).json({ message: 'Аватарка отсутствует' });
    }

    await pool.query('UPDATE users SET profile_picture = NULL WHERE id = $1', [userId]);
    res.json({ message: '✅ Аватарка успешно удалена' });
  } catch (error) {
    console.error('Ошибка при удалении аватарки:', error);
    res.status(500).json({ message: 'Ошибка при удалении аватарки' });
  }
});

router.get('/linked-accounts', authenticateToken, async (req, res) => {
  console.log("🔍 [DEBUG] Запрос на /linked-accounts");
    console.log("🔍 [DEBUG] req.user:", req.user);
    console.log("🔍 [DEBUG] req.params:", req.params);
    console.log("🔍 [DEBUG] req.query:", req.query);
  console.log("📌 Текущий пользователь:", req.user);

  if (!req.user || typeof req.user.id !== 'number' || isNaN(req.user.id)) {
      console.error("❌ Ошибка: userId отсутствует или некорректный:", req.user);
      return res.status(400).json({ message: 'Некорректный ID пользователя' });
  }

  const userId = parseInt(req.user.id, 10); // ✅ Приведение к числу
  if (!Number.isInteger(userId)) {
      console.error("❌ Ошибка: ID пользователя не число:", req.user.id);
      return res.status(400).json({ message: 'Некорректный ID пользователя' });
  }

  req.user.id = userId;  // Принудительно устанавливаем как число

  await getLinkedAccounts(req, res);
});

// Получение всех пользователей
router.get('/', handleGetUsers);

// Получение профиля текущего пользователя
router.get('/profile', authenticateToken, getProfile);

// Обновление профиля текущего пользователя
router.put('/profile', updateProfile);

// Получение одного пользователя по ID
router.get('/:id', getUserById);

// Создание нового пользователя
router.post('/', handleCreateUser);

router.get('/:id/weight-history', getWeightHistory);

router.post('/record-weight', recordWeight);

router.get('/:id/body-measurements', getBodyMeasurements);

router.post('/update-body-measurements', updateBodyMeasurements);

router.get('/:id/body-measurements-history', getBodyMeasurementsHistory);

router.post('/record-body-measurements', recordBodyMeasurements);

router.get('/notifications', authenticateToken, getUserNotifications);
router.post('/notifications/read', authenticateToken, markNotificationAsRead);

router.post('/update-stats', authenticateToken, updateUserStats);

// router.post('/update-role', authenticateToken, checkRoles(['admin']), updateUserRole);
router.post('/update-role', authenticateToken, (req, res, next) => {
  console.log(`🔹 Запрос на смену роли от ${req.user?.id}`);
  next();
}, updateUserRole);

// router.post('/create', authenticateToken, authorizeRole(['admin', 'coach']), createActivity);

router.post('/update-weight', updateWeight);

// router.get('/linked-accounts', authenticateToken, async (req, res) => {
//   console.log("🔍 [DEBUG] Запрос на /linked-accounts");
//     console.log("🔍 [DEBUG] req.user:", req.user);
//     console.log("🔍 [DEBUG] req.params:", req.params);
//     console.log("🔍 [DEBUG] req.query:", req.query);
//   console.log("📌 Текущий пользователь:", req.user);

//   if (!req.user || typeof req.user.id !== 'number' || isNaN(req.user.id)) {
//       console.error("❌ Ошибка: userId отсутствует или некорректный:", req.user);
//       return res.status(400).json({ message: 'Некорректный ID пользователя' });
//   }

//   const userId = parseInt(req.user.id, 10); // ✅ Приведение к числу
//   if (!Number.isInteger(userId)) {
//       console.error("❌ Ошибка: ID пользователя не число:", req.user.id);
//       return res.status(400).json({ message: 'Некорректный ID пользователя' });
//   }

//   req.user.id = userId;  // Принудительно устанавливаем как число

//   await getLinkedAccounts(req, res);
// });

router.post('/link-account', authenticateToken, validateUserId, linkAccount);

router.post('/switch-account', authenticateToken, switchAccount);

router.post('/forgot-password', forgotPassword);

module.exports = router;
