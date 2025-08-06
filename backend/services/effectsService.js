// ✅ services/effectsService.js
const { MinecraftProfile, StatEffect, StatEffectVit, StatEffectAgi, StatEffectLuk, StatEffectDex, StatEffectInt } = require('../models');
const { Op } = require('sequelize');

const allowedStats = ['str', 'agi', 'vit', 'dex', 'int', 'luk'];

async function getTotalEffects(req, res) {
  const input = req.params.uuid;

  const profile = await MinecraftProfile.findOne({
    where: isNaN(input) ? { uuid: input } : { user_id: parseInt(input) }
  });

  if (!profile) return res.status(404).json({ error: 'Profile not found' });

  const bonuses = {};
  const vitLevel = profile.vit || 0;

  // 🔁 Общие бонусы по таблице stat_effect
  for (const stat of allowedStats) {
    const level = profile[stat] || 0;
    if (level === 0) continue;

    const rows = await StatEffect.findAll({
      where: {
        stat_name: stat,
        stat_level: { [Op.lte]: level }
      }
    });

    for (const row of rows) {
    const effect = row.effect_type;
    if (!bonuses[effect]) bonuses[effect] = 0;
    bonuses[effect] += parseFloat(row.value || 0);

    // Дополнительные бонусы, если они есть в строке
    bonuses.knockback_bonus = (bonuses.knockback_bonus || 0) + (row.knockback_bonus || 0);
    bonuses.block_break_speed_bonus = (bonuses.block_break_speed_bonus || 0) + (row.block_break_speed_bonus || 0);
}

  }

  // 🔁 Дополнительно: бонусы из stat_effect_vit
  const vitRows = await StatEffectVit.findAll({
    where: {
      level: { [Op.lte]: vitLevel }
    }
  });

  let vit_hp_bonus = 0;
  let vit_armor_bonus = 0;

  for (const row of vitRows) {
    vit_hp_bonus += row.health_bonus || 0;
    vit_armor_bonus += row.armor_bonus || 0;
  }

  // 🧩 Добавляем в ответ
  bonuses.vit_hp_bonus = vit_hp_bonus;
  bonuses.vit_armor_bonus = vit_armor_bonus;

    // AGI
  const agiLevel = profile.agi || 0;

  const agiRows = await StatEffectAgi.findAll({
    where: {
      level: { [Op.lte]: agiLevel }
    }
  });

  let attack_speed_bonus = 0;
  let speed_bonus = 0;
  let agi_dodge_chance = 0; // ✅ ИСПРАВЛЕНО название переменной
  let hunger_penalty = 0;

  for (const row of agiRows) {
    attack_speed_bonus += row.attack_speed_bonus || 0;
    speed_bonus += row.speed_bonus || 0;
    agi_dodge_chance += row.dodge_chance || 0; // ✅ тоже исправлено
    hunger_penalty += row.hunger_penalty || 0;
  }

  bonuses.attack_speed_bonus = attack_speed_bonus;
  bonuses.speed_bonus = speed_bonus;
  // bonuses.dodge_chance = dodge_chance;
  bonuses.hunger_penalty = hunger_penalty;

const lukLevel = profile.luk || 0;

const lukRows = await StatEffectLuk.findAll({
  where: {
    level: { [Op.lte]: lukLevel }
  }
});

let luk_dodge_bonus = 0;
let block_drop_chance = 0;
let mob_drop_chance = 0;
let farm_yield_bonus = 0;

for (const row of lukRows) {
  luk_dodge_bonus += row.dodge_chance || 0; // ✅ если переименовал в БД — используем dodge_chance
  block_drop_chance += row.block_drop_bonus || 0;
  mob_drop_chance += row.mob_drop_bonus || 0;
  farm_yield_bonus += row.farm_yield_bonus || 0;
}

// Добавляем к общим бонусам
// bonuses.dodge_chance = (bonuses.dodge_chance || 0) + luk_dodge_bonus;
bonuses.block_drop_chance = block_drop_chance;
bonuses.mob_drop_chance = mob_drop_chance;
bonuses.farm_yield_bonus = farm_yield_bonus;

// ✅ Финальное суммирование уворота от AGI + LUK
bonuses.dodge_chance = agi_dodge_chance + luk_dodge_bonus;

console.log("👀 Final dodge_chance:", bonuses.dodge_chance);

const dexLevel = profile.dex || 0;

const dexRows = await StatEffectDex.findAll({
  where: {
    level: { [Op.lte]: dexLevel }
  }
});

let accuracy_bonus = 0;
let ranged_damage_bonus = 0;
let egg_damage_bonus = 0;
let snowball_damage_bonus = 0;

for (const row of dexRows) {
  accuracy_bonus += row.accuracy_bonus || 0;
  ranged_damage_bonus += row.ranged_damage_bonus || 0;
  egg_damage_bonus += row.egg_damage_bonus || 0;
  snowball_damage_bonus += row.snowball_damage_bonus || 0;
}

bonuses.accuracy_bonus = accuracy_bonus;
bonuses.ranged_damage_bonus = ranged_damage_bonus;
bonuses.egg_damage_bonus = egg_damage_bonus;
bonuses.snowball_damage_bonus = snowball_damage_bonus;

const intLevel = profile.int || 0;
const intRows = await StatEffectInt.findAll({
  where: { level: { [Op.lte]: intLevel } }
});

let magic_resistance = 0;
let magic_attack_bonus = 0;
let mana_bonus = 0;
let mana_regen = 0; // ✅ обязательно нужно объявить

for (const row of intRows) {
  magic_resistance += row.magic_resistance || 0;
  magic_attack_bonus += row.magic_attack_bonus || 0;
  mana_bonus += row.mana_bonus || 0;
  mana_regen += row.mana_regen || 0; // ✅ добавлено
}

bonuses.magic_resistance = magic_resistance;
bonuses.magic_attack_bonus = magic_attack_bonus;
bonuses.mana_bonus = mana_bonus;
bonuses.mana_regen = mana_regen; // ✅ добавлено

  return res.json({ stats: bonuses });
  
}


module.exports = { getTotalEffects };
