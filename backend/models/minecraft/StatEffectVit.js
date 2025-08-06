module.exports = (sequelize, DataTypes) => {
    return sequelize.define('StatEffectVit', {
      level: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      health_bonus: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 0
      },
      armor_bonus: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 0
      }
    }, {
      tableName: 'stat_effect_vit',
      timestamps: false,
      schema: 'minecraft'
    });
  };