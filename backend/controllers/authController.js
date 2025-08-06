const nodemailer = require('nodemailer');
const SibApiV3Sdk = require('sib-api-v3-sdk');
const { User, MinecraftProfile  } = require('../models');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
// const pool = require('../db');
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
// const transporter = nodemailer.createTransport({
//   service: 'gmail', 
//   auth: {
//       user: 'funcatcherslv@gmail.com', // Укажите вашу почту
//       pass: 'hxls syau wmps obcv' // Укажите пароль или используйте App Password (рекомендовано)
//   }
// });

// // Функция отправки email с паролем
// const sendEmail = async (email, password) => {
//   try {
//       await transporter.sendMail({
//           from: 'funcatcherslv@gmail.com',
//           to: email,
//           subject: 'Ваш пароль от аккаунта',
//           text: `Здравствуйте!\n\nВаш пароль: ${password}\n\nПожалуйста, сохраните его в безопасном месте.`
//       });
//       console.log(`Email отправлен на ${email}`);
//   } catch (error) {
//       console.error('Ошибка отправки email:', error);
//   }
// };

const brevoClient = SibApiV3Sdk.ApiClient.instance;
brevoClient.authentications['api-key'].apiKey = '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';

const brevoApi = new SibApiV3Sdk.TransactionalEmailsApi();

const sendEmail = async (email, password) => {
  const emailData = {
    sender: { name: 'FunCatchers', email: 'funcatcherslv@gmail.com' },
    to: [{ email }],
    subject: 'Ваш пароль от аккаунта',
    htmlContent: `
      <html>
        <body>
          <h2>Здравствуйте!</h2>
          <p>Ваш пароль: <strong>${password}</strong></p>
          <p>Пожалуйста, сохраните его в безопасном месте.</p>
        </body>
      </html>
    `
  };

  try {
    const response = await brevoApi.sendTransacEmail(emailData);
    console.log('✅ Brevo ответ:', response);
  } catch (error) {
    console.error('❌ Ошибка Brevo:', error.response?.body || error.message);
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
      // body_measurements
      club,
      minecraft_password
    } = req.body;

    const profile_picture = req.file ? req.file.path : null;
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      username,
      email,
      password: hashedPassword,
      first_name,
      last_name,
      birth_date,
      weight,
      phone,
      gender,
      macibu_darba_vieta,
      nodarbibas: Array.isArray(nodarbibas) ? nodarbibas : [],
      // body_measurements: Array.isArray(body_measurements) ? body_measurements : [],
      profile_picture,
      club,
      minecraft_password
    });

    await sendEmail(email, password);

    console.log('✅ Пользователь создан:', newUser.toJSON());

    res.status(201).json({ message: 'User registered successfully', id: newUser.id });

  } catch (error) {
    console.error('❌ Ошибка при регистрации:', error);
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
      const user = await User.findOne({ where: { username } });
  
      if (!user) return res.status(404).json({ message: 'Пользователь не найден' });
  
      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) return res.status(401).json({ message: 'Неверный пароль' });
  
      const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET);
  
      let avatarList = FighterBoys;
      if (user.gender && user.gender.toLowerCase() === "sieviete") {
        avatarList = FighterGirls;
      }
  
      if (!user.profile_picture) {
        const newAvatar = avatarList[user.id % avatarList.length];
        user.profile_picture = newAvatar;
        await user.save();
      }

      const mcProfile = await MinecraftProfile.findOne({
        where: { user_id: user.id }
      });
      
      if (mcProfile) {
        user.minecraft_uuid = mcProfile.uuid;
      
        // Обновим users таблицу, чтобы сохранить UUID в user
        await user.update({ minecraft_uuid: mcProfile.uuid });
      }
  
      res.json({
        token,
        id: user.id,
        role: user.role,
        profile_picture: user.profile_picture,
        minecraft_uuid: user.minecraft_uuid 
      });
  
    } catch (err) {
      console.error('Ошибка при входе:', err);
      res.status(500).json({ message: 'Ошибка сервера' });
    }
  };
  
  
  // Восстановление пароля
const forgotPassword = async (req, res) => {
  try {
    const { username, email } = req.body;

    const user = await User.findOne({ where: { username, email } });

    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден. Проверьте введенные данные.' });
    }

    const newPassword = crypto.randomBytes(4).toString('hex');
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await user.update({ password: hashedPassword });

    await sendEmail(user.email, newPassword);

    res.json({ message: 'Новый пароль отправлен на вашу почту.' });
  } catch (error) {
    console.error('❌ Ошибка при восстановлении пароля:', error);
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

const loginMinecraft = async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await User.findOne({ where: { username } });

    if (!user) return res.status(404).json({ message: 'Пользователь не найден' });

    if (!user.minecraft_password) {
      return res.status(400).json({ message: 'У пользователя не установлен пароль для Minecraft' });
    }

    if (user.minecraft_password !== password) {
      return res.status(401).json({ message: 'Неверный пароль Minecraft' });
    }

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET);

    res.json({
      token,
      id: user.id,
      role: user.role,
      profile_picture: user.profile_picture
    });
  } catch (err) {
    console.error('Ошибка при логине Minecraft:', err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};


module.exports = { registerUser, loginUser, generateAccessToken, forgotPassword, reloginUser, loginMinecraft };