module.exports = (sequelize, DataTypes) => {
  return sequelize.define('StatEffectAgi', {
    level: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true     // ← Это теперь ключ
    },
    attack_speed_bonus: {
      type: DataTypes.DOUBLE,
      allowNull: false,
      defaultValue: 0
    },
    speed_bonus: {
      type: DataTypes.DOUBLE,
      allowNull: false,
      defaultValue: 0
    },
    dodge_chance: {
      type: DataTypes.DOUBLE,
      allowNull: false,
      defaultValue: 0
    },
    hunger_penalty: {
      type: DataTypes.DOUBLE,
      allowNull: false,
      defaultValue: 0
    }
  }, {
    tableName: 'stat_effect_agi',
    timestamps: false,
    schema: 'minecraft',
    id: false          // ← Важно! Sequelize не должен ожидать поле id
  });
};
