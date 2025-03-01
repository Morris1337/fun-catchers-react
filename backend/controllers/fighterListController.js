// const users = await pool.query(
//   `SELECT id, first_name, last_name, TO_CHAR(birth_date, 'YYYY-MM-DD') AS birth_date, 
//           gender, weight, role 
//    FROM public.users 
//    ORDER BY last_name ASC`
// );


const getAthletes = async (req, res) => {
  try {
    console.log("🔍 [DEBUG] req.params:", req.params);
    console.log("🔍 [DEBUG] req.query:", req.query);
    
    // ❌ Проверяем, не передан ли "athletes" как ID
    if (isNaN(req.query.id)) {
        console.error("❌ Ошибка: ID должен быть числом!");
        return res.status(400).json({ message: "Некорректный ID" });
    }
    const users = await pool.query('SELECT id, first_name, last_name, birth_date, gender, weight, role FROM users ORDER BY rating DESC');
    const formattedUsers = users.rows.map(user => {
      let parsedNodarbibas;

      try {
        if (typeof user.nodarbibas === 'string') {
          // console.log(`📌 [DEBUG] Парсим nodarbibas для ${user.id}:`, user.nodarbibas);
          parsedNodarbibas = JSON.parse(user.nodarbibas);
        } else {
          parsedNodarbibas = user.nodarbibas || [];
        }
      } catch (error) {
        console.error(`❌ Ошибка парсинга JSON в nodarbibas для user ${user.id}:`, error);
        parsedNodarbibas = []; // Если ошибка, ставим пустой массив
      }

      return {
        ...user,
        nodarbibas: parsedNodarbibas,
      };
    });
    res.json(formattedUsers);
    // res.json(users.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getAthletes };
