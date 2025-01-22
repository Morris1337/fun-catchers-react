const express = require('express');
const multer = require('multer');
const pool = require('../db'); // Убедитесь, что путь к файлу `db.js` корректен
const fs = require('fs');
const path = require('path');
// const { authorizeRole } = require('../middleware/roleMiddleware')
const { body, validationResult } = require('express-validator');
const authenticateToken = require('../middleware/authenticateToken');
const { registerUser, loginUser, refreshToken } = require('../controllers/authController');
const { handleGetUsers, handleCreateUser, getUserById, getProfile, updateProfile, getWeightHistory, recordWeight,
  getBodyMeasurements, updateBodyMeasurements, getBodyMeasurementsHistory, recordBodyMeasurements,
  getUserNotifications,markNotificationAsRead, updateUserStats} = require('../controllers/userController');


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

// Настройка multer для загрузки файлов
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
      const uploadPath = path.join(__dirname, '..', 'uploads', 'avatars');
      if (!fs.existsSync(uploadPath)) {
          fs.mkdirSync(uploadPath, { recursive: true }); // Создаёт директорию, если она отсутствует
      }
      cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
      cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({ storage });

// Маршрут для загрузки аватарки
// router.post('/upload-avatar', authenticateToken, upload.single('avatar'), async (req, res) => {
//   try {
//       const userId = req.user.id; // Убедитесь, что `req.user` корректно заполнен
//       if (!userId) {
//           return res.status(401).json({ message: 'Пользователь не авторизован' });
//       }

//       const avatarUrl = `/uploads/avatars/${req.file.filename}`;

//       // Удаление старой аватарки
//       const user = await pool.query('SELECT profile_picture FROM users WHERE id = $1', [userId]);
//       if (user.rows[0]?.profile_picture) {
//           const oldAvatarPath = path.join(__dirname, '..', user.rows[0].profile_picture);
//           if (fs.existsSync(oldAvatarPath)) {
//               fs.unlinkSync(oldAvatarPath);
//           }
//       }

//       // Обновление ссылки на новую аватарку
//       await pool.query('UPDATE users SET profile_picture = $1 WHERE id = $2', [avatarUrl, userId]);

//       res.json({ message: 'Аватарка успешно загружена', avatarUrl });
//   } catch (error) {
//       console.error('Ошибка при загрузке аватарки:', error);
//       res.status(500).json({ message: 'Ошибка при загрузке аватарки' });
//   }
// });
router.post('/upload-avatar', authenticateToken, upload.single('avatar'), async (req, res) => {
  try {
      const userId = req.user.id;
      if (!userId) {
          return res.status(401).json({ message: 'Пользователь не авторизован' });
      }

      const avatarUrl = `/uploads/avatars/${req.file.filename}`;

      // Удаление старой аватарки
      const user = await pool.query('SELECT profile_picture FROM users WHERE id = $1', [userId]);
      if (user.rows[0]?.profile_picture) {
          const oldAvatarPath = path.join(__dirname, '..', user.rows[0].profile_picture);
          if (fs.existsSync(oldAvatarPath)) {
              fs.unlinkSync(oldAvatarPath);
          }
      }

      // Обновление ссылки на новую аватарку
      await pool.query('UPDATE users SET profile_picture = $1 WHERE id = $2', [avatarUrl, userId]);

      res.json({ message: 'Аватарка успешно загружена', avatarUrl });
  } catch (error) {
      console.error('Ошибка при загрузке аватарки:', error);
      res.status(500).json({ message: 'Ошибка при загрузке аватарки' });
  }
});


// Удаление аватарки
router.delete('/delete-avatar', async (req, res) => {
    try {
        const userId = req.user.id;

        // Получение текущей аватарки
        const user = await pool.query('SELECT profile_picture FROM users WHERE id = $1', [userId]);
        if (!user.rows[0]?.profile_picture) {
            return res.status(400).json({ message: 'Аватарка отсутствует' });
        }

        const avatarPath = path.join(__dirname, '..', user.rows[0].profile_picture);

        // Удаление файла
        fs.unlink(avatarPath, (err) => {
            if (err) console.error('Ошибка при удалении аватарки:', err);
        });

        // Удаление ссылки из базы данных
        await pool.query('UPDATE users SET profile_picture = NULL WHERE id = $1', [userId]);
        res.json({ message: 'Аватарка успешно удалена' });
    } catch (error) {
        console.error('Ошибка при удалении аватарки:', error);
        res.status(500).json({ message: 'Ошибка при удалении аватарки' });
    }
});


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

router.get('/notifications', authenticateToken, getUserNotifications);
router.post('/notifications/read', authenticateToken, markNotificationAsRead);

router.post('/update-stats', authenticateToken, updateUserStats);

// router.post('/create', authenticateToken, authorizeRole(['admin', 'coach']), createActivity);


// router.post('/update-weight', updateWeight);


module.exports = router;
