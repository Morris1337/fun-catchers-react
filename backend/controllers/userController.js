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
} = req.body;
// console.log('Полученные данные:', req.body);

const updatedUser = await pool.query(
  `UPDATE users 
   SET first_name = $1, last_name = $2, birth_date = $3,
       macibu_darba_vieta = $4, phone = $5, gender = $6,
       weight = $7, nodarbibas = $8
   WHERE id = $9 RETURNING *`,
  [
    first_name,
    last_name,
    birth_date,
    macibu_darba_vieta,
    phone,
    gender,
    weight,
    JSON.stringify(nodarbibas), // Если это массив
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


module.exports = { handleGetUsers, handleCreateUser, getUserById, getProfile, updateProfile, getUserData, getWeightHistory, recordWeight };
