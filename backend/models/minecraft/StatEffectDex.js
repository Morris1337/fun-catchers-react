module.exports = (sequelize, DataTypes) => {
  return sequelize.define('StatEffectDex', {
    level: {
      type: DataTypes.INTEGER,
      primaryKey: true
    },
    accuracy_bonus: {
      type: DataTypes.DOUBLE,
      defaultValue: 0
    },
    ranged_damage_bonus: {
      type: DataTypes.DOUBLE,
      defaultValue: 0
    },
    egg_damage_bonus: {
        type: DataTypes.DOUBLE,
        defaultValue: 0
    },
    snowball_damage_bonus: {
        type: DataTypes.DOUBLE,
        defaultValue: 0
    }

  }, {
    schema: 'minecraft',
    tableName: 'stat_effect_dex',
    timestamps: false,
    id: false
  });
};
