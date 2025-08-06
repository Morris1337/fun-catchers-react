module.exports = (sequelize, DataTypes) => {
  return sequelize.define('StatEffectLuk', {
    level: {
      type: DataTypes.INTEGER,
      primaryKey: true
    },
    dodge_chance: {
      type: DataTypes.DOUBLE,
      defaultValue: 0
    },
    block_drop_bonus: {
      type: DataTypes.DOUBLE,
      defaultValue: 0
    },
    mob_drop_bonus: {
      type: DataTypes.DOUBLE,
      defaultValue: 0
    },
    farm_yield_bonus: {
      type: DataTypes.DOUBLE,
      defaultValue: 0
    }
  }, {
    
    schema: 'minecraft',
    tableName: 'stat_effect_luk',
    timestamps: false,
    id: false          // ← Важно! Sequelize не должен ожидать поле id
  });
};
