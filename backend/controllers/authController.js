const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../db');

// Регистрация пользователя
const registerUser = async (req, res) => {
  try {
      const {
          username,
          email,
          password,
          first_name,
          last_name,
          birth_date,
          weight,
          phone,
          gender,
          macibu_darba_vieta,
          nodarbibas,
          body_measurements
      } = req.body;
      

      // Обработка аватара
      const profile_picture = req.file ? req.file.path : null;

      // Хеширование пароля
      const hashedPassword = await bcrypt.hash(password, 10);

      // Сохранение пользователя в базе данных
      await pool.query(
          `INSERT INTO users (
              username, email, password, first_name, last_name,
              birth_date, weight, phone, gender, macibu_darba_vieta,
              nodarbibas, body_measurements, profile_picture
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
          [
              username,
              email,
              hashedPassword,
              first_name,
              last_name,
              birth_date,
              weight,
              phone,
              gender,
              macibu_darba_vieta,
              JSON.stringify(nodarbibas || []), // Преобразование массива в JSON
              JSON.stringify(body_measurements || []), // Преобразование массива в JSON
              profile_picture
          ]
      );
      console.log('Полученные данные:', {
        username,
        email,
        password,
        first_name,
        last_name,
        birth_date,
        weight,
        phone,
        gender,
        macibu_darba_vieta,
        nodarbibas,
        body_measurements,
        profile_picture,
    });

      res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
      console.error('Ошибка при регистрации:', error);
      res.status(500).json({ message: 'Ошибка сервера' });
  }
};


// Логин пользователя
const generateAccessToken = (user) => {
    return jwt.sign(user, process.env.JWT_SECRET, { expiresIn: '1h' });
  };
  
  const generateRefreshToken = (user) => {
    return jwt.sign(user, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
  };

  const loginUser = async (req, res) => {
    const { username, password } = req.body;
  
    try {
      const user = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
  
      if (user.rows.length === 0) {
        return res.status(404).json({ message: 'Пользователь не найден' });
      }
  
      const validPassword = await bcrypt.compare(password, user.rows[0].password);
      if (!validPassword) {
        return res.status(401).json({ message: 'Неверный пароль' });
      }
  
      const payload = { id: user.rows[0].id, role: user.rows[0].role };

      const accessToken = generateAccessToken(payload);
      const refreshToken = generateRefreshToken(payload);

      // Сохранение refreshToken в базе данных
      await pool.query('UPDATE users SET refresh_token = $1 WHERE id = $2', [refreshToken, user.rows[0].id]);

      res.json({ 
        token: accessToken, 
        refreshToken, 
        id: user.rows[0].id, 
        role: user.rows[0].role // Добавляем роль
    });
    } catch (err) {
      console.error('Ошибка при входе:', err);
      res.status(500).json({ message: 'Ошибка сервера' });
    }
  };
  


  const refreshToken = async (req, res) => {
  const { token } = req.body;

  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  try {
    const user = await pool.query('SELECT * FROM users WHERE refresh_token = $1', [token]);

    if (user.rows.length === 0) {
      return res.status(403).json({ message: 'Invalid refresh token' });
    }

    jwt.verify(token, process.env.JWT_REFRESH_SECRET, (err, decoded) => {
      if (err) {
        return res.status(403).json({ message: 'Invalid refresh token' });
      }

      const payload = { id: decoded.id, role: decoded.role };
      const newAccessToken = generateAccessToken(payload);

      res.json({ accessToken: newAccessToken });
    });
  } catch (err) {
    console.error('Ошибка при обновлении токена:', err);
    res.status(500).json({ message: 'Server error' });
  }
};


  
  

module.exports = { registerUser, loginUser, refreshToken };