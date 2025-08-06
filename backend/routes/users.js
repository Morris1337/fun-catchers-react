const express = require('express');
const multer = require('multer');
const pool = require('../db'); // Убедитесь, что путь к файлу `db.js` корректен
const fs = require('fs');
const path = require('path');
// const { authorizeRole } = require('../middleware/roleMiddleware')
const { body, validationResult } = require('express-validator');
const authenticateToken = require('../middleware/authenticateToken');
// const { checkPermission } = require('../middleware/roleMiddleware');
const { getAthletes } = require('../controllers/fighterListController');
const { classLevels } = require('../middleware/roleMiddleware'); 
const { registerUser, loginUser, forgotPassword, reloginUser, loginMinecraft} = require('../controllers/authController');
const { handleGetUsers, handleCreateUser, getUserById, getProfile, updateProfile, getWeightHistory, recordWeight,
  getBodyMeasurements, updateBodyMeasurements, getBodyMeasurementsHistory, recordBodyMeasurements,
  getUserNotifications,markNotificationAsRead, updateUserStats, updateUserRole, updateWeight,
  getLinkedAccounts, linkAccount, switchAccount, unlinkAccount, getRolesFromDB, updateUserClass} = require('../controllers/userController');
const { getUserPermissions } = require('../controllers/permissionsController');
const { getPayments, updatePayment } = require("../controllers/PaymentsController"); // Контроллер оплат
  const validateUserId = require('../middleware/validateUserId'); // ✅ Добавляем middleware


const router = express.Router();

router.get('/permissions', authenticateToken, getUserPermissions);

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

// ✅ РЕГИСТРАЦИЯ ПОЛЬЗОВАТЕЛЯ С АВАТАРКОЙ
router.post(
  '/register',
  upload.single('profile_picture'),
  [
    body('username').notEmpty().withMessage('Username is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
  ],
  (req, res) => {
    console.log('📦 [DEBUG] req.body:', req.body);

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Обработка JSON-строк в multipart (если frontend отправляет через FormData)
    try {
      req.body.nodarbibas = JSON.parse(req.body.nodarbibas || '[]');
    } catch (e) {
      req.body.nodarbibas = [];
    }

    try {
      req.body.body_measurements = JSON.parse(req.body.body_measurements || '[]');
    } catch (e) {
      req.body.body_measurements = [];
    }

    registerUser(req, res);
  }
);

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
    const role = req.user?.role; // Добавляем безопасное извлечение роли

    if (!role) {
      console.error("❌ Ошибка: роль не определена!");
      return res.status(403).json({ message: "Ошибка авторизации" });
    }
    
    const avatarUrl = `/uploads/avatars/${req.file.filename}`;
    console.log(`🔍 [DEBUG] Запрос к базе: SELECT permission FROM role_permissions WHERE role = '${role}'`);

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
    console.log(`🔍 [DEBUG] Запрос к базе: SELECT permission FROM role_permissions WHERE role = '${role}'`);

    const user = await pool.query('SELECT profile_picture FROM users WHERE id = $1', [userId]);
    if (!user.rows[0]?.profile_picture) {
      return res.status(400).json({ message: 'Аватарка отсутствует' });
    }
    console.log(`🔍 [DEBUG] Запрос к базе: SELECT permission FROM role_permissions WHERE role = '${role}'`);

    await pool.query('UPDATE users SET profile_picture = NULL WHERE id = $1', [userId]);
    res.json({ message: '✅ Аватарка успешно удалена' });
  } catch (error) {
    console.error('Ошибка при удалении аватарки:', error);
    res.status(500).json({ message: 'Ошибка при удалении аватарки' });
  }
});

router.get('/linked-accounts', authenticateToken, getLinkedAccounts);

// Маршрут для получения списка ролей
router.get('/roles', async (req, res) => {
  try {
      const roles = await getRolesFromDB(req, res);
      res.json(roles);
  } catch (error) {
      console.error('Ошибка получения ролей:', error);
      res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Маршрут для получения списка классов
// router.get('/classes', (req, res) => {
//   res.json({ classes: classLevels }); // Оборачиваем в объект
// });

const getClasses = async (req, res) => {
  try {
    const result = await pool.query('SELECT name FROM classes');
    res.json({ classes: result.rows.map(row => row.name) });
  } catch (error) {
    console.error("❌ Ошибка получения классов:", error);
    res.status(500).json({ message: "Ошибка сервера" });
  }
};

router.get('/classes', getClasses);

// ✅ Добавляем маршруты оплат прямо сюда
router.get('/payments', getPayments); // Получение всех оплат
router.post('/payments', updatePayment); // Добавление/обновление оплаты

// Маршрут для обновления класса пользователя
router.post('/update-class', authenticateToken, updateUserClass);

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
router.post('/update-stats-minecraft', updateUserStats);


router.post('/update-role', authenticateToken, updateUserRole);

router.post('/update-weight', authenticateToken, updateWeight);

router.post('/unlink-account', authenticateToken, unlinkAccount);

router.post('/link-account', authenticateToken, validateUserId, linkAccount);

router.post('/switch-account', authenticateToken, switchAccount);

router.post('/forgot-password', forgotPassword);

router.post('/relogin', authenticateToken, reloginUser);

router.get('/athletes', authenticateToken, getAthletes);

router.post('/login-minecraft', loginMinecraft);

module.exports = router;
