const { DataTypes } = require('sequelize');
const { QueryTypes } = require('sequelize');
const { Op } = require('sequelize');
const db = require('../config/db');
const StatEffectModel = require('./minecraft/stat_effect');
const StatEffectVitModel = require('./minecraft/StatEffectVit');
const StatEffectAgiModel = require('./minecraft/StatEffectAgi');
const StatEffectLukModel = require("./minecraft/StatEffectLuk");
const StatEffectDexModel = require('./minecraft/StatEffectDex');
const StatEffectIntModel = require('./minecraft/StatEffectInt');
const MinecraftPermissionEXPModel = require('./minecraft/minecraftpermissionexp');



const StatEffect = StatEffectModel(db, DataTypes);
db.StatEffect = StatEffect;

const StatEffectVit = StatEffectVitModel(db, DataTypes);
db.StatEffectVit = StatEffectVit;

const StatEffectAgi = StatEffectAgiModel(db, DataTypes);
db.StatEffectAgi = StatEffectAgi;

const StatEffectLuk = StatEffectLukModel(db, DataTypes);
db.StatEffectLuk = StatEffectLuk;

const StatEffectDex = StatEffectDexModel(db, DataTypes);
db.StatEffectDex = StatEffectDex;

const StatEffectInt = StatEffectIntModel(db, DataTypes);
db.StatEffectInt = StatEffectInt;

const MinecraftPermissionEXP = MinecraftPermissionEXPModel(db, DataTypes);
db.MinecraftPermissionEXP = MinecraftPermissionEXP;


// Пример — таблица users
const User = db.define('users', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  
    username: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    email: { type: DataTypes.STRING(100), allowNull: false },
    password: { type: DataTypes.STRING(100), allowNull: false },
  
    birth_date: { type: DataTypes.DATEONLY, allowNull: false },
    weight: { type: DataTypes.DECIMAL, allowNull: false },
  
    created_at: { type: DataTypes.DATE },
    role: { type: DataTypes.STRING, allowNull: false, defaultValue: 'user' },
  
    category: { type: DataTypes.STRING(100) },
    first_name: { type: DataTypes.STRING(100) },
    last_name: { type: DataTypes.STRING(100) },
    phone: { type: DataTypes.STRING(20) },
    gender: { type: DataTypes.STRING(10) },
    organization: { type: DataTypes.STRING(100) },
  
    refresh_token: { type: DataTypes.TEXT },
    macibu_darba_vieta: { type: DataTypes.STRING(255) },
  
    nodarbibas: { type: DataTypes.JSONB, defaultValue: [] },
    body_measurements: { type: DataTypes.JSONB, defaultValue: [], allowNull: true },
    notifications: { type: DataTypes.JSONB, defaultValue: [] },
  
    profile_picture: { type: DataTypes.TEXT },
    rating: { type: DataTypes.INTEGER, defaultValue: 0 },
    exp: { type: DataTypes.INTEGER, defaultValue: 0 },
    currency: { type: DataTypes.INTEGER, defaultValue: 0 },
  
    trainings_count: { type: DataTypes.INTEGER, defaultValue: 0 },
    competitions_count: { type: DataTypes.INTEGER, defaultValue: 0 },
    events_count: { type: DataTypes.INTEGER, defaultValue: 0 },
  
    parent_id: { type: DataTypes.INTEGER },
  
    extra_roles: { type: DataTypes.ARRAY(DataTypes.TEXT), defaultValue: [] },
    class: {
      type: DataTypes.STRING(3),
      defaultValue: 'E',
      validate: {
        isIn: [['E', 'D', 'C', 'B', 'A', 'S', 'S+']],
      }
    },
    minecraft_password: {
        type: DataTypes.STRING(100),
        allowNull: true
      },
      minecraft_uuid: {
        type: DataTypes.STRING(64),
        allowNull: true,
      },   
      club: {
        type: DataTypes.STRING(100),
        allowNull: true
      },
  }, 
  {
    timestamps: false,
    underscored: true,
  });

//Таблица уровней
const Level = db.define('Level', {
  level: {
    type: DataTypes.INTEGER,
    primaryKey: true
  },
  exp_required: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  hp_bonus: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}, {
  tableName: 'levels',
  timestamps: false
});
  
// CREATE TABLE levels (
//   level INT PRIMARY KEY,
//   exp_required INT NOT NULL
// );

// INSERT INTO levels (level, exp_required) VALUES
//   (1, 0),
//   (2, 20),
//   (3, 60),
//   (4, 120),
//   (5, 200),
//   (6, 300),
//   (7, 420),
//   (8, 560),
//   (9, 720),
//   (10, 900);

const MinecraftProfile = db.define('minecraft_profiles', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  minecraft_nick: {
    type: DataTypes.STRING(32),
    allowNull: false
  },
  uuid: {
    type: DataTypes.STRING(64),
    allowNull: false
  },
  health: {
    type: DataTypes.FLOAT,
    defaultValue: 20
  },
  max_health: {
    type: DataTypes.FLOAT,
    defaultValue: 20
  },
  level: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  armor: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  main_hand: {
    type: DataTypes.STRING(64)
  },
  effects: {
    type: DataTypes.JSONB,
    defaultValue: []
  },
  inventory: {
    type: DataTypes.JSONB,
    defaultValue: []
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  
  // Добавляем в MinecraftProfile 👇
  str: { type: DataTypes.INTEGER, defaultValue: 0 },
  agi: { type: DataTypes.INTEGER, defaultValue: 0 },
  vit: { type: DataTypes.INTEGER, defaultValue: 0 },
  dex: { type: DataTypes.INTEGER, defaultValue: 0 },
  int: { type: DataTypes.INTEGER, defaultValue: 0 },
  luk: { type: DataTypes.INTEGER, defaultValue: 0 },
  mana: { type: DataTypes.INTEGER, defaultValue: 30 }, // ✅ Новое поле
  max_mana: {
    type: DataTypes.DOUBLE, 
    defaultValue: 30 
  }

}, {
  timestamps: false,
  underscored: true
});
  

module.exports = { User, Level, MinecraftProfile, StatEffect, db, StatEffectVit, StatEffectAgi, StatEffectLuk, StatEffectDex, StatEffectInt,
 MinecraftPermissionEXP };

