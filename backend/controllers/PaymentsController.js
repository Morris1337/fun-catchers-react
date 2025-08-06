const db = require("../db"); // Подключение к БД

// 📌 Получение всех оплат
const getPayments = async (req, res) => {
  try {
    console.log("📥 [GET] Получаем список оплат...");
    const payments = await db.query(`
        SELECT id, user_id::INTEGER, first_name, last_name, role, date, is_paid 
        FROM payments 
        ORDER BY date DESC
      `);
          res.json(payments.rows);
  } catch (err) {
    console.error("❌ Ошибка получения оплат:", err);
    res.status(500).json({ error: "Ошибка при получении оплат" });
  }
};

// 📌 Добавление/обновление оплаты
const updatePayment = async (req, res) => {
  const { user_id, first_name, last_name, role, date, is_paid } = req.body;

  if (!user_id || !first_name || !last_name || !role || !date || is_paid === undefined) {
    return res.status(400).json({ error: "⚠️ Отсутствуют обязательные поля" });
  }

  try {
    console.log(`📤 [POST] Обновляем оплату для ID: ${user_id}, Дата: ${date}`);

    const query = `
      INSERT INTO payments (user_id, first_name, last_name, role, date, is_paid)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (user_id, date) DO UPDATE SET is_paid = EXCLUDED.is_paid
      RETURNING *;
    `;

    const values = [user_id, first_name, last_name, role, date, is_paid];
    const result = await db.query(query, values);

    console.log("✅ [DEBUG] Оплата успешно обновлена:", result.rows[0]);
    res.json({ success: true, payment: result.rows[0] });
  } catch (err) {
    console.error("❌ Ошибка при сохранении оплаты:", err);
    res.status(500).json({ error: "Ошибка при сохранении оплаты" });
  }
};

module.exports = { getPayments, updatePayment };
