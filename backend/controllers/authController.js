const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../db');

console.log('JWT_SECRET:', process.env.JWT_SECRET);
// Регистрация пользователя
const registerUser = async (req, res) => {
    const { username, email, password, birth_date, weight } = req.body;

    try {
        // Проверка на существующий email
        const userExists = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userExists.rows.length > 0) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Хеширование пароля
        const hashedPassword = await bcrypt.hash(password, 10);

        // Вставка в базу данных
        const newUser = await pool.query(
            'INSERT INTO users (username, email, password, birth_date, weight) VALUES ($1, $2, $3, $4, $5) RETURNING id, username, email',
            [username, email, hashedPassword, birth_date, weight]
        );

        res.status(201).json({ message: 'User registered successfully', user: newUser.rows[0] });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Логин пользователя
const loginUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        // Поиск пользователя
        const user = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (user.rows.length === 0) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Проверка пароля
        const validPassword = await bcrypt.compare(password, user.rows[0].password);
        if (!validPassword) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Создание JWT-токена
        const token = jwt.sign(
            { id: user.rows[0].id },
            process.env.JWT_SECRET, // Ключ для подписи
            { expiresIn: '1h' }
        );
        

        res.json({ message: 'Login successful', token });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};


module.exports = { registerUser, loginUser };