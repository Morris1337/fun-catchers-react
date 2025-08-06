module.exports = (sequelize, DataTypes) => {
  return sequelize.define('StatEffectInt', {
    level: {
      type: DataTypes.INTEGER,
      primaryKey: true
    },
    magic_resistance: {
      type: DataTypes.DOUBLE,
      defaultValue: 0
    },
    magic_attack_bonus: {
      type: DataTypes.DOUBLE,
      defaultValue: 0
    },
    mana_bonus: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    mana_regen: {
      type: DataTypes.DOUBLE,
      defaultValue: 0
    }
  }, {
    schema: 'minecraft',
    tableName: 'stat_effect_int',
    timestamps: false,
    id: false
  });
};
