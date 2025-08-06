// const pool = require('../db/db');

// // Пример: получение всех пользователей
// async function getUsers() {
//   const result = await pool.query('SELECT * FROM users');
//   return result.rows;
// }

// // Пример: создание нового пользователя
// async function createUser(name, email) {
//   const result = await pool.query(
//     'INSERT INTO users (name, email) VALUES ($1, $2) RETURNING *',
//     [name, email]
//   );
//   return result.rows[0];
// }

// module.exports = {
//   getUsers,
//   createUser
// };
