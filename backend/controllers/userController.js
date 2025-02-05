const pool = require('../db');

// Получение всех пользователей
const handleGetUsers = async (req, res) => {
  try {
    const users = await pool.query('SELECT id, username, email, role, weight, category FROM users');
    res.json(users.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// Создание нового пользователя (если нужно)
const handleCreateUser = async (req, res) => {
  const { username, email, role } = req.body;

  try {
    const newUser = await pool.query(
      'INSERT INTO users (username, email, role) VALUES ($1, $2, $3) RETURNING *',
      [username, email, role]
    );
    res.json(newUser.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

const getUserById = async (req, res) => {
  const { id } = req.params;

  try {
    const user = await pool.query('SELECT * FROM users WHERE id = $1', [id]);


    if (user.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user.rows[0]);
  } catch (err) {
    console.error('Ошибка сервера:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

const getUserNotifications = async (req, res) => {
  const userId = req.user?.id;

  if (!userId) {
    return res.status(400).json({ message: 'User ID not found in token' });
  }

  try {
    const notifications = await pool.query(`
      SELECT * FROM notifications
      WHERE user_id = $1 AND is_read = FALSE
      ORDER BY created_at DESC
    `, [userId]);

    res.json(notifications.rows);
  } catch (error) {
    console.error('Ошибка при получении уведомлений:', error.message);
    res.status(500).json({ message: 'Ошибка при загрузке уведомлений' });
  }
};


const markNotificationAsRead = async (req, res) => {
  const { notificationId } = req.body;

  try {
      await pool.query(`
          UPDATE notifications SET is_read = TRUE WHERE id = $1
      `, [notificationId]);

      res.json({ message: 'Уведомление отмечено как прочитанное' });
  } catch (error) {
      console.error('Ошибка при обновлении уведомления:', error);
      res.status(500).json({ message: 'Ошибка сервера' });
  }
};


const jwt = require('jsonwebtoken');

// Получение данных текущего пользователя
const getProfile = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.id;

    // Запрос к базе данных
    const result = await pool.query(
      `SELECT TO_CHAR(birth_date, 'YYYY-MM-DD') AS birth_date, id, username, email, first_name, last_name, macibu_darba_vieta, weight, role, category, phone, gender, nodarbibas 
       FROM users 
       WHERE id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const user = result.rows[0]; // Определяем переменную `user`
        // Преобразуем поле nodarbibas в массив
    res.json(user);
  } catch (err) {
    console.error('Ошибка сервера:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

const updateProfile = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.id;

    const {
  first_name,
  last_name,
  birth_date,
  macibu_darba_vieta,
  phone,
  gender,
  weight,
  nodarbibas,
  body_measurements, // Добавляем поле
} = req.body;
// console.log('Полученные данные:', req.body);

const updatedUser = await pool.query(
  `UPDATE users 
   SET first_name = $1, last_name = $2, birth_date = $3,
       macibu_darba_vieta = $4, phone = $5, gender = $6,
       weight = $7, nodarbibas = $8, body_measurements = $9
   WHERE id = $10 RETURNING *`,
  [
    first_name,
    last_name,
    birth_date,
    macibu_darba_vieta,
    phone,
    gender,
    weight,
    JSON.stringify(nodarbibas), // Если это массив
    JSON.stringify(body_measurements), // Преобразуем в JSON
    userId,
  ]
);
// console.log('Обновлённые данные:', updatedUser.rows[0]); // Проверьте, что данные обновлены

    res.json({
      message: "Profile updated successfully",
      user: updatedUser.rows[0],
    });
  } catch (err) {
    console.error("Ошибка при обновлении профиля:", err);
    res.status(500).json({ message: "Server error" });
  }
};

const getUserData = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.id;

    const user = await pool.query(`SELECT * FROM users WHERE id = $1`, [userId]);

    if (user.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user.rows[0]);
  } catch (error) {
    console.error("Ошибка при получении данных профиля:", error);
    res.status(500).json({ message: "Ошибка сервера" });
  }
};

const getWeightHistory = async (req, res) => {
  const { id } = req.params;
  try {
      const history = await pool.query(
          'SELECT weight, recorded_at FROM weight_history WHERE user_id = $1 ORDER BY recorded_at ASC',
          [id]
      );
      res.json(history.rows);
  } catch (err) {
      console.error('Ошибка при получении истории веса:', err);
      res.status(500).json({ message: 'Ошибка сервера' });
  }
};

const recordWeight = async (req, res) => {
  const { userId, weight } = req.body;
  try {
      await pool.query(
          'INSERT INTO weight_history (user_id, weight) VALUES ($1, $2)',
          [userId, weight]
      );
      res.json({ message: 'Вес успешно обновлен' });
  } catch (err) {
      console.error('Ошибка при записи веса:', err);
      res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Получение истории замеров
const getBodyMeasurements = async (req, res) => {
  const { id } = req.params;
  try {
      const result = await pool.query(
          'SELECT body_measurements FROM users WHERE id = $1',
          [id]
      );
      if (result.rows.length === 0) {
          return res.status(404).json({ message: 'User not found' });
      }
      res.json(result.rows[0].body_measurements);
  } catch (err) {
      console.error('Ошибка при получении замеров:', err);
      res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Обновление замеров тела
const updateBodyMeasurements = async (req, res) => {
  const { userId, measurements } = req.body;

  if (!Array.isArray(measurements)) {
      return res.status(400).json({ message: 'Invalid measurements format' });
  }

  try {
      const result = await pool.query(
          'UPDATE users SET body_measurements = $1 WHERE id = $2 RETURNING body_measurements',
          [JSON.stringify(measurements), userId]
      );

      if (result.rows.length === 0) {
          return res.status(404).json({ message: 'User not found' });
      }

      res.json({
          message: 'Замеры успешно обновлены',
          bodyMeasurements: result.rows[0].body_measurements,
      });
  } catch (err) {
      console.error('Ошибка при обновлении замеров:', err);
      res.status(500).json({ message: 'Ошибка сервера' });
  }
};

const getBodyMeasurementsHistory = async (req, res) => {
  const { id } = req.params; // Извлекаем `id` вместо `userId`

  if (!id) {
    return res.status(400).json({ message: "User ID is required" });
  }

  try {
    const result = await pool.query(
      'SELECT measurements FROM body_measurements_history WHERE user_id = $1 ORDER BY id ASC',
      [id]
    );

    res.json(result.rows.map(row => row.measurements));
  } catch (err) {
    console.error("Ошибка при получении истории замеров:", err);
    res.status(500).json({ message: "Ошибка при получении истории замеров" });
  }
};

const recordBodyMeasurements = async (req, res) => {
  const { userId, measurements } = req.body;

  if (!userId || !measurements) {
      return res.status(400).json({ message: "User ID and measurements are required" });
  }

  try {
      const queryText = `
          INSERT INTO body_measurements_history (user_id, measurements)
          VALUES ($1, $2)
      `;
      await pool.query(queryText, [userId, JSON.stringify(measurements)]);
      res.status(201).json({ message: "Measurements saved successfully" });
  } catch (error) {
      console.error("Error saving measurements:", error);
      res.status(500).json({ message: "Error saving measurements" });
  }
};

const updateWeight = async (req, res) => {
  const { userId, weight } = req.body;

  if (!userId || !weight) {
    return res.status(400).json({ message: "User ID and weight are required" });
  }

  try {
    await pool.query(
      'UPDATE users SET weight = $1 WHERE id = $2',
      [weight, userId]
    );
    res.status(200).json({ message: "Weight updated successfully" });
  } catch (error) {
    console.error("Ошибка при обновлении веса:", error);
    res.status(500).json({ message: "Ошибка при обновлении веса" });
  }
};

const updateUserStats = async (req, res) => {
  const { userId, ratingPoints = 0, currency = 0 } = req.body;

  try {
      const result = await pool.query(
          `UPDATE users 
           SET rating = COALESCE(rating, 0) + $1, 
               currency = COALESCE(currency, 0) + $2 
           WHERE id = $3 
           RETURNING id, rating, currency`,
          [ratingPoints, currency, userId]
      );

      if (result.rows.length === 0) {
          return res.status(404).json({ message: 'User not found' });
      }

      res.json({
          message: 'User stats updated successfully',
          user: result.rows[0],
      });
  } catch (error) {
      console.error('Error updating user stats:', error);
      res.status(500).json({ message: 'Server error' });
  }
};

const updateUserRole = async (req, res) => {
  const { userId, newRole } = req.body;
  const requesterRole = req.user.role; // Роль пользователя, который делает запрос

  if (!userId || !newRole) {
      return res.status(400).json({ message: 'User ID and new role are required' });
  }

  try {
      // Проверяем, если текущий пользователь не admin или superadmin, он не может менять роли
      if (requesterRole !== 'admin' && requesterRole !== 'superadmin') {
          return res.status(403).json({ message: 'You do not have permission to change roles' });
      }

      // Если админ пытается понизить себя, запрещаем это
      const currentUser = await pool.query('SELECT role FROM users WHERE id = $1', [userId]);
      if (currentUser.rows.length === 0) {
          return res.status(404).json({ message: 'User not found' });
      }

      if (currentUser.rows[0].role === 'admin' && requesterRole !== 'superadmin') {
          return res.status(403).json({ message: 'Only superadmin can demote an admin' });
      }
      // 🔴 Добавляем логирование перед выполнением запроса к базе данных
      console.log(`Обновление роли пользователя ID=${userId} на ${newRole}`);

      // Обновляем роль пользователя
      const result = await pool.query(
          'UPDATE users SET role = $1 WHERE id = $2 RETURNING id, username, role',
          [newRole, userId]
      );
      // 🔴 Логируем результат
      console.log(`Результат обновления:`, result.rows);

      // 🔴 Принудительный выход пользователя (сброс токена)
      // await pool.query('UPDATE users SET token = NULL WHERE id = $1', [userId]);

      res.json({
          message: 'User role updated successfully',
          user: result.rows[0],
      });
  } catch (error) {
      console.error('Error updating user role:', error);
      res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { handleGetUsers, handleCreateUser, getUserById, getProfile, updateProfile, getUserData, getWeightHistory, recordWeight,
  getBodyMeasurements, updateBodyMeasurements, getBodyMeasurementsHistory, recordBodyMeasurements, updateWeight,
  getUserNotifications,markNotificationAsRead, updateUserStats, updateUserRole};
