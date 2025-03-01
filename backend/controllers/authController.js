const nodemailer = require('nodemailer');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const crypto = require('crypto'); // ✅ Импортируем crypto

const FighterBoys = [
  "/static/avata-img/Avatar-boy-1-removebg-preview.png",
  "/static/avata-img/Avatar-boy-2-removebg-preview.png",
  "/static/avata-img/Avatar-boy-3.png",
  "/static/avata-img/Avatar-boy-4.png",
  "/static/avata-img/Avatar-boy-5.png",
  "/static/avata-img/Avatar-boy-6.png",
  "/static/avata-img/Avatar-boy-7.png"
];

const FighterGirls = [
  "/static/avata-img/Avatar-girl-1-removebg-preview.png",
  "/static/avata-img/Avatar-girl-2-removebg-preview.png",
  "/static/avata-img/Avatar-girl-3-removebg-preview.png",
  "/static/avata-img/Avatar-girl-4.png",
  "/static/avata-img/Avatar-girl-5.png"
];


// Конфигурация почтового сервера
const transporter = nodemailer.createTransport({
  service: 'gmail', 
  auth: {
      user: 'funcatcherslv@gmail.com', // Укажите вашу почту
      pass: 'fkjc qgza bkxr fpvt' // Укажите пароль или используйте App Password (рекомендовано)
  }
});

// Функция отправки email с паролем
const sendEmail = async (email, password) => {
  try {
      await transporter.sendMail({
          from: 'funcatcherslv@gmail.com',
          to: email,
          subject: 'Ваш пароль от аккаунта',
          text: `Здравствуйте!\n\nВаш пароль: ${password}\n\nПожалуйста, сохраните его в безопасном месте.`
      });
      console.log(`Email отправлен на ${email}`);
  } catch (error) {
      console.error('Ошибка отправки email:', error);
  }
};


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
      // Отправка email с паролем
      await sendEmail(email, password);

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
    return jwt.sign(user, process.env.JWT_SECRET);
  };

  const loginUser = async (req, res) => {
    const { username, password } = req.body;
  
    try {
      console.log(`🔍 [DEBUG] Попытка входа: ${username}`);
  
      const userQuery = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
  
      if (userQuery.rows.length === 0) {
        console.log(`❌ [ERROR] Пользователь не найден: ${username}`);
        return res.status(404).json({ message: 'Пользователь не найден' });
      }
  
      const user = userQuery.rows[0]; 
  
      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        console.log(`❌ [ERROR] Неверный пароль для: ${username}`);
        return res.status(401).json({ message: 'Неверный пароль' });
      }
  
      const payload = { id: user.id, role: user.role };
      const accessToken = generateAccessToken(payload);
  
      // 🔍 Проверка данных пользователя
      console.log(`✅ [DEBUG] Пользователь: ${user.username}, ID: ${user.id}, Gender: ${user.gender}`);
  
      let avatarList = FighterBoys; 
      if (user.gender && user.gender.toLowerCase() === "sieviete") {
        avatarList = FighterGirls; 
      }
  
      let profile_picture = user.profile_picture;
  
      if (!profile_picture) {
        profile_picture = avatarList[user.id % avatarList.length]; // Убираем лишний /static/avata-img/
    
        console.log(`🔄 [DEBUG] Присваиваем новую аватарку: ${profile_picture} для ${user.username}`);
    
        try {
            profile_picture = profile_picture.replace('//static/avata-img/', '/static/avata-img/');
    
            const updateResult = await pool.query(
                "UPDATE users SET profile_picture = $1 WHERE id = $2 RETURNING profile_picture",
                [profile_picture, user.id]
            );
    
            if (updateResult.rows.length > 0) {
                profile_picture = updateResult.rows[0].profile_picture;
                console.log(`✅ [DEBUG] Аватарка сохранена в БД: ${profile_picture}`);
            } else {
                console.error("❌ [ERROR] Ошибка при обновлении аватарки в БД!");
            }
        } catch (err) {
            console.error("❌ [ERROR] Ошибка при обновлении аватарки:", err.message);
        }
    } else {
        console.log(`✅ [DEBUG] У пользователя уже есть аватарка: ${profile_picture}`);
    }
    
  
      res.json({
        token: accessToken,
        id: user.id,
        role: user.role,
        profile_picture
      });
  
      console.log(`✅ [DEBUG] Успешный вход: ${username}, аватарка: ${profile_picture}`);
  
    } catch (err) {
      console.error('❌ [ERROR] Ошибка при входе:', err);
      res.status(500).json({ message: 'Ошибка сервера' });
    }
  };
  
  // Восстановление пароля
const forgotPassword = async (req, res) => {
  try {
      const { username, email } = req.body;

      // Проверяем, существует ли пользователь с таким логином и email
      const userQuery = await pool.query('SELECT * FROM users WHERE username = $1 AND email = $2', [username, email]);

      if (userQuery.rows.length === 0) {
          return res.status(404).json({ message: 'Пользователь не найден. Проверьте введенные данные.' });
      }

      const user = userQuery.rows[0];

      // Генерация нового случайного пароля (8 символов)
      const newPassword = crypto.randomBytes(4).toString('hex');

      // Хешируем новый пароль перед сохранением
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Обновляем пароль в базе данных
      await pool.query('UPDATE users SET password = $1 WHERE id = $2', [hashedPassword, user.id]);

      // Отправляем новый пароль на email
      await sendEmail(user.email, newPassword);

      res.json({ message: 'Новый пароль отправлен на вашу почту.' });
  } catch (error) {
      console.error('Ошибка при восстановлении пароля:', error);
      res.status(500).json({ message: 'Ошибка сервера. Попробуйте позже.' });
  }
};

const reloginUser = async (req, res) => {
  const userId = req.user.id;
  const { password } = req.body;

  try {
    // Получаем пользователя по ID из токена
    const userQuery = await pool.query('SELECT * FROM users WHERE id = $1', [userId]);

    if (userQuery.rows.length === 0) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }

    const user = userQuery.rows[0];

    // Проверяем пароль
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ message: 'Неверный пароль' });
    }

    // Создаём новый токен
    const payload = { id: user.id, role: user.role };
    const accessToken = jwt.sign(payload, process.env.JWT_SECRET);

    res.json({ accessToken });
  } catch (err) {
    console.error('Ошибка при повторной авторизации:', err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};


module.exports = { registerUser, loginUser, generateAccessToken, forgotPassword, reloginUser };