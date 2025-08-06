// controllers/minecraftController.js

const { User, MinecraftProfile, MinecraftPermissionEXP   } = require('../models');
// StatEffectVit, StatEffectAgi, StatEffectLuk, StatEffectDex, StatEffectInt,
const {StatEffectVit, StatEffectAgi, StatEffectLuk, StatEffectDex, StatEffectInt, StatEffect} = require('../models'); // где db.StatEffect, db.StatEffectAgi и т.д.
const { Op } = require('sequelize');


const getBalance = async (req, res) => {
  const { username } = req.body;

  try {
    const user = await User.findOne({ where: { username } });
    if (!user) return res.status(404).json({ message: 'Пользователь не найден' });

    res.json({ balance: user.currency });
  } catch (err) {
    console.error('Ошибка получения баланса:', err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

const transferCurrency = async (req, res) => {
  const { fromUsername, toUsername, amount } = req.body;

  try {
    let sender, receiver;
    const amt = parseInt(amount);
    if (isNaN(amt) || amt <= 0) {
      return res.status(400).json({ message: 'Неверная сумма перевода' });
    }

    // 🟢 Обработка отправителя
    if (fromUsername === 'BANK') {
      sender = { username: 'BANK', currency: Number.MAX_SAFE_INTEGER };
    } else {
      sender = await User.findOne({ where: { username: fromUsername } });
      if (!sender) return res.status(404).json({ message: 'Отправитель не найден' });
      if (sender.currency < amt) {
        return res.status(400).json({ message: 'Недостаточно средств у отправителя' });
      }
    }

    // 🟢 Обработка получателя
    if (toUsername === 'BANK') {
      receiver = { username: 'BANK', currency: 0 };
    } else {
      receiver = await User.findOne({ where: { username: toUsername } });
      if (!receiver) return res.status(404).json({ message: 'Получатель не найден' });
    }

    // 🟢 Выполнение перевода
    if (sender.username !== 'BANK') sender.currency -= amt;
    if (receiver.username !== 'BANK') receiver.currency += amt;

    if (sender.username !== 'BANK') await sender.save();
    if (receiver.username !== 'BANK') await receiver.save();

    res.json({ message: '✅ Перевод выполнен' });
  } catch (err) {
    console.error('Ошибка перевода валюты:', err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

const updatePlayerStats = async (req, res) => {
  const {
    username,
    uuid,
    health,
    maxHealth,
    level,
    armor,
    mainHand,
    effects,
    inventory
  } = req.body;

  try {
    const user = await User.findOne({ where: { username } });
    if (!user) return res.status(404).json({ message: 'Пользователь не найден' });

    const [levelData] = await User.sequelize.query(
      'SELECT * FROM calculate_level(:exp)',
      {
        replacements: { exp: user.exp || 0 },
        type: User.sequelize.QueryTypes.SELECT
      }
    );
    
    const level = levelData?.level || 1;

    // Найдём профиль игрока или создадим
    const [profile, created] = await MinecraftProfile.findOrCreate({
      where: { user_id: user.id },
      defaults: {
        user_id: user.id,
        minecraft_nick: username,
        uuid,
        health,
        max_health: maxHealth,
        armor,
        main_hand: mainHand,
        effects,
        inventory
      }
    });

    if (!created) {
      // Обновим существующий профиль
      profile.minecraft_nick = username;
      profile.uuid = uuid;
      profile.health = health;
      profile.max_health = maxHealth;
      profile.level = level;
      profile.armor = armor;
      profile.main_hand = mainHand;
      profile.effects = effects;
      profile.inventory = inventory;
      profile.updated_at = new Date();
      await profile.save();
    }

    res.json({ message: '✅ Профиль обновлён', updated: !created });
  } catch (err) {
    console.error('❌ Ошибка при обновлении профиля:', err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

const getPlayerStats = async (req, res) => {
  const { uuid, health, max_health } = req.body;
  if (!uuid || health == null || max_health == null) {
    return res.status(400).json({ message: 'Некорректные данные' });
  }
  try {
    const profile = await MinecraftProfile.findOne({ where: { uuid } });
    if (!profile) {
      return res.status(404).json({ message: 'Профиль не найден' });
    }

profile.health = health;
    profile.max_health = max_health;
    await profile.save();

    res.status(200).json({ message: 'Здоровье обновлено' });
    } catch (err) {
    console.error('Ошибка получения профиля:', err);
    res.status(500).json({ message: 'Ошибка сервера' });
    }
};

const getPlayerStatsByUserId = async (req, res) => {
  const { userId } = req.params;

  try {
    const profile = await MinecraftProfile.findOne({
      where: { user_id: userId }
    });

    if (!profile) {
      return res.status(404).json({ message: 'Профиль не найден' });
    }

    res.json(profile);
  } catch (err) {
    console.error('Ошибка получения профиля по user_id:', err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

const getStatsByUuid = async (req, res) => {
  const { uuid } = req.params;

  try {
    const profile = await MinecraftProfile.findOne({ where: { uuid } });

    if (!profile) {
      return res.status(404).json({ message: 'Профиль не найден' });
    }

    const { str, agi, vit, dex, int, luk } = profile;

    res.json({ str, agi, vit, dex, int, luk });
  } catch (error) {
    console.error('Ошибка при получении статов:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

const updateStatsByUuid = async (req, res) => {
  const { uuid } = req.params;
  const { str, agi, vit, dex, int, luk } = req.body;

  try {
    const profile = await MinecraftProfile.findOne({ where: { uuid } });

    if (!profile) {
      return res.status(404).json({ message: 'Профиль не найден' });
    }

    profile.str = str ?? profile.str;
    profile.agi = agi ?? profile.agi;
    profile.vit = vit ?? profile.vit;
    profile.dex = dex ?? profile.dex;
    profile.int = int ?? profile.int;
    profile.luk = luk ?? profile.luk;

    await profile.save();

    res.json({ message: '✅ Статы обновлены', profile });
  } catch (error) {
    console.error('Ошибка обновления статов:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

const allowedStats = ['str', 'agi', 'vit', 'dex', 'int', 'luk'];

// 1. Получить свободные очки
const getAvailableStatPoints = async (req, res) => {
  const { username } = req.params;
  try {
    const user = await User.findOne({ where: { username } });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const profile = await MinecraftProfile.findOne({ where: { user_id: user.id } });
    if (!profile) return res.status(404).json({ message: 'Minecraft profile not found' });

    const usedPoints = allowedStats.reduce((sum, stat) => sum + (profile[stat] || 0), 0);
    const level = await getLevelFromEXP(user.exp);

    return res.json({ level, used: usedPoints, available: level - usedPoints });
  } catch (err) {
    console.error('Ошибка получения очков:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// SQL-функция getLevelFromEXP
async function getLevelFromEXP(exp) {
  const [result] = await User.sequelize.query(
    'SELECT * FROM calculate_level(:exp)',
    { replacements: { exp }, type: User.sequelize.QueryTypes.SELECT }
  );
  return result?.level || 1;
}

// 2. Прокачка стата
const distributeStatPoint = async (req, res) => {
  const { username, stat } = req.body;
  if (!allowedStats.includes(stat)) {
    return res.status(400).json({ message: 'Invalid stat name' });
  }

  try {
    const user = await User.findOne({ where: { username } });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const profile = await MinecraftProfile.findOne({ where: { user_id: user.id } });
    if (!profile) return res.status(404).json({ message: 'Minecraft profile not found' });

    const usedPoints = allowedStats.reduce((sum, s) => sum + (profile[s] || 0), 0);
    const level = await getLevelFromEXP(user.exp);
    const available = level - usedPoints;

    if (available <= 0) {
      return res.status(400).json({ message: 'Нет свободных очков' });
    }

    profile[stat] += 1;
    await profile.save();

    return res.json({ message: `+1 к ${stat.toUpperCase()}`, stat, newValue: profile[stat] });
  } catch (err) {
    console.error('Ошибка прокачки:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

const getFullStatPanel = async (req, res) => {
  const { userId } = req.params;

  try {
    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const profile = await MinecraftProfile.findOne({ where: { user_id: userId } });
    if (!profile) return res.status(404).json({ message: 'Minecraft profile not found' });

    const stats = {
      str: profile.str || 0,
      agi: profile.agi || 0,
      vit: profile.vit || 0,
      dex: profile.dex || 0,
      int: profile.int || 0,
      luk: profile.luk || 0
    };

    const usedPoints = Object.values(stats).reduce((a, b) => a + b, 0);
    const level = await getLevelFromEXP(user.exp || 0);
    const available = level - usedPoints;

    res.json({ stats, available });
  } catch (error) {
    console.error("❌ Ошибка получения full-stats:", error);
    res.status(500).json({ message: 'Server error' });
  }
};

const playerStatsHandler = async (req, res) => {
  const method = req.method;

  if (method === 'GET') {
    // 📥 Получение здоровья
    const { uuid } = req.params;
    if (!uuid) return res.status(400).json({ message: 'UUID отсутствует' });

    try {
      const profile = await MinecraftProfile.findOne({ where: { uuid } });
      if (!profile) return res.status(404).json({ message: 'Профиль не найден' });

      const user = await User.findByPk(profile.user_id);
      if (!user) return res.status(404).json({ message: 'Пользователь не найден' });

      const [bonusRow] = await User.sequelize.query(
        'SELECT get_health_bonus(:exp) AS bonus',
        {
          replacements: { exp: user.exp || 0 },
          type: User.sequelize.QueryTypes.SELECT
        }
      );

      const bonus = bonusRow?.bonus || 0;

      // 💾 Обновляем профиль если нужно
      if (profile.bonus_health !== bonus) {
        profile.bonus_health = bonus;
        profile.max_health = 60 + bonus;
        await profile.save(); // persist!
      }

      return res.json({
        health: profile.health,
        max_health: profile.max_health,
        bonus_health: bonus
      });
    } catch (err) {
      console.error('❌ Ошибка при получении ХП:', err);
      return res.status(500).json({ message: 'Ошибка сервера' });
    }
  }

  if (method === 'POST') {
    // 💾 Сохранение ХП
    const { uuid, health, max_health } = req.body;
    if (!uuid || health == null || max_health == null) {
      return res.status(400).json({ message: 'Некорректные данные' });
    }

    try {
      const profile = await MinecraftProfile.findOne({ where: { uuid } });
      if (!profile) {
        return res.status(404).json({ message: 'Профиль не найден' });
      }

      profile.health = health;
      profile.max_health = max_health;
      await profile.save();

      return res.json({ message: 'HP обновлены' });
    } catch (err) {
      console.error('❌ Ошибка при сохранении ХП:', err);
      return res.status(500).json({ message: 'Ошибка сервера' });
    }
  }

  // ❌ Метод не поддерживается
  res.status(405).json({ message: 'Метод не поддерживается' });
};


const getHealthStatsByUuid = async (req, res) => {
  const { uuid } = req.params;

  try {
    const profile = await MinecraftProfile.findOne({ where: { uuid } });
    if (!profile) {
      return res.status(404).json({ message: 'Профиль не найден' });
    }

    const user = await User.findByPk(profile.user_id);
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }

    const [bonusRow] = await User.sequelize.query(
      'SELECT get_health_bonus(:exp) AS bonus',
      {
        replacements: { exp: user.exp || 0 },
        type: User.sequelize.QueryTypes.SELECT
      }
    );

    const bonus = bonusRow?.bonus || 0;

    res.json({
      health: profile.health,
      max_health: profile.max_health,
      bonus_health: bonus
    });
  } catch (err) {
    console.error('Ошибка получения ХП по UUID:', err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

const recalcBonusHealth = async (req, res) => {
  const { uuid } = req.params;
  if (!uuid) return res.status(400).json({ message: 'UUID отсутствует' });

  try {
    const profile = await MinecraftProfile.findOne({ where: { uuid } });
    if (!profile) return res.status(404).json({ message: 'Профиль не найден' });

    const user = await User.findByPk(profile.user_id);
    if (!user) return res.status(404).json({ message: 'Пользователь не найден' });

    const [bonusRow] = await User.sequelize.query(
      'SELECT get_health_bonus(:exp) AS bonus',
      {
        replacements: { exp: user.exp || 0 },
        type: User.sequelize.QueryTypes.SELECT
      }
    );

    const newBonus = Number(bonusRow?.bonus || 0);
    const currentBonus = Number(profile.bonus_health || 0);

    // 🔎 Проверка, изменился ли бонус
    if (Math.floor(newBonus) === Math.floor(currentBonus)) {
      return res.status(200).json({
        updated: false,
        message: '⚠️ Ваш уровень не изменился — бонус не обновлён',
        bonus: currentBonus
      });
    }

    // 🆙 Бонус изменился — сохраняем
    profile.bonus_health = newBonus;
    await profile.save();

    return res.json({
      updated: true,
      message: '✅ Бонус здоровья обновлён',
      bonus: newBonus
    });


  } catch (err) {
    console.error('❌ Ошибка при пересчёте бонуса:', err);
    return res.status(500).json({ message: 'Ошибка сервера' });
  }
};

async function getUserIdByUsername(req, res) {
    const username = req.params.username;

    if (!username) {
        return res.status(400).json({ error: 'Missing username' });
    }

    try {
        const result = await db.query(
            'SELECT id FROM users WHERE username = $1',
            [username]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        return res.json({ id: result.rows[0].id });
    } catch (error) {
        console.error('❌ Ошибка при поиске userId:', error);
        return res.status(500).json({ error: 'Server error' });
    }
}

// GET /minecraft/resolve-user/:username
async function resolveUserIdByUsername(req, res) {
  const { username } = req.params;
  try {
    const profile = await MinecraftProfile.findOne({ where: { minecraft_nick: username } });
    if (!profile) return res.status(404).json({ error: 'User not found' });
    return res.json({ userId: profile.user_id });
  } catch (error) {
    console.error("❌ Ошибка resolve-user:", error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function getPlayerClassByUuid(req, res) {
  const { uuid } = req.params;

  try {
    const user = await User.findOne({ where: { minecraft_uuid: uuid } });

    if (!user) {
      return res.status(404).json({ error: 'Игрок не найден' });
    }

    return res.json({ class: user.class }); // ⚠️ это поле есть в таблице users
  } catch (e) {
    console.error("❌ Ошибка получения класса игрока:", e);
    return res.status(500).json({ error: 'Ошибка сервера' });
  }
}

async function getPlayerExp(req, res) {
  const { uuid } = req.params;

  try {
    const user = await User.findOne({ where: { minecraft_uuid: uuid } });

    if (!user) return res.status(404).json({ error: 'Пользователь не найден' });

    return res.json({ exp: user.exp });
  } catch (e) {
    console.error("Ошибка при получении exp:", e);
    return res.status(500).json({ error: 'Ошибка сервера' });
  }
}

async function getPermissionsByExp(req, res) {
  const { uuid } = req.params;

  try {
    const userRes = await pool.query(
      'SELECT exp FROM users WHERE minecraft_uuid = $1',
      [uuid]
    );

    if (userRes.rowCount === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userExp = userRes.rows[0].exp;

    const permRes = await pool.query(
      'SELECT permission FROM minecraft.minecraft_permission_exp WHERE required_exp <= $1',
      [userExp]
    );

    const permissions = permRes.rows.map(r => r.permission);

    return res.json({ permissions });
  } catch (err) {
    console.error("❌ Ошибка получения прав по exp:", err);
    return res.status(500).json({ error: 'Server error' });
  }
}

const permissionCheck = async (req, res) => {
  const uuid = req.params.uuid;
  const profile = await MinecraftProfile.findOne({ where: { uuid } });
  const user = await User.findByPk(profile.userId);

  const exp = user.exp;
  const className = user.class;

  const permissions = await MinecraftPermissionEXP.findAll({
    where: {
      required_exp: { [Op.lte]: exp },
      required_class: className,
    },
  });

  const permissionList = permissions.map(p => p.permission);
  res.json({ permissions: permissionList });
};

// 📥 Получить список прав на основе EXP и класса
async function getPermissionList(req, res) {
  const { uuid } = req.params;

  try {
    // 🔹 Найти пользователя по UUID
    const profile = await MinecraftProfile.findOne({ where: { uuid } });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    const user = await User.findOne({ where: { id: profile.user_id } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const exp = user.exp || 0;
    const playerClass = user.class || null;

    // 🔍 Найдём все разрешения, которые соответствуют уровню и классу
    const list = await MinecraftPermissionEXP.findAll({
      where: {
        required_exp: { [Op.lte]: exp },
        [Op.or]: [
          { required_class: playerClass },
          { required_class: null },
        ]
      }
    });

    const permissions = list.map(p => p.permission);
    return res.json({ permissions });

  } catch (err) {
    console.error('❌ Ошибка в getPermissionList:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

// ✅ Обновление маны и максимальной маны игрока
const updateMana = async (req, res) => {
  try {
    const { user_id, mana, max_mana } = req.body;

    if (!user_id || mana == null || max_mana == null) {
      return res.status(400).json({ message: 'Missing data' });
    }

    const profile = await MinecraftProfile.findOne({ where: { user_id } });

    if (!profile) {
      return res.status(404).json({ message: 'Minecraft profile not found' });
    }

    profile.mana = mana;
    profile.max_mana = max_mana;

    await profile.save();

    res.status(200).json({ message: 'Mana updated' });
  } catch (err) {
    console.error('❌ Ошибка сохранения маны:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// GET /api/minecraft/stat-effects/:statName
async function getStatEffects(req, res) {
  const statName = req.params.statName;
  let Model = null;
  switch(statName) {
    case 'str':
      Model = StatEffect;
      break;
    case 'agi':
      Model = StatEffectAgi;
      break;
    case 'vit':
      Model = StatEffectVit;
      break;
    case 'dex':
      Model = StatEffectDex;
      break;
    case 'int':
      Model = StatEffectInt;
      break;
    case 'luk':
      Model = StatEffectLuk;
      break;
    default:
      return res.status(400).json({ error: 'Unknown stat' });
  }

  const rows = await Model.findAll({ order: [['level' in Model.rawAttributes ? 'level' : 'stat_level', 'ASC']] });
  res.json(rows);
}

module.exports = {
  getPlayerExp,
  getBalance,
  transferCurrency,
  updatePlayerStats,
  getPlayerStats,
  getPlayerStatsByUserId,
  getStatsByUuid,
  updateStatsByUuid,
  getAvailableStatPoints,
  distributeStatPoint,
  getFullStatPanel,
  playerStatsHandler,
  getHealthStatsByUuid,
  recalcBonusHealth,
  getUserIdByUsername,
  resolveUserIdByUsername,
  getPlayerClassByUuid,
  getPermissionsByExp,
  permissionCheck,
  getPermissionList,
  updateMana,
  getStatEffects
};
