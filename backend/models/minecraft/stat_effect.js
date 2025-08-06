module.exports = (sequelize, DataTypes) => {
    const StatEffect = sequelize.define('StatEffect', {
      stat_name: {
        type: DataTypes.STRING,
        allowNull: false
      },
      stat_level: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      effect_type: {
        type: DataTypes.STRING,
        allowNull: false
      },
      value: {
        type: DataTypes.FLOAT,
        allowNull: false
      },
      jump_bonus: {
        type: DataTypes.FLOAT,
        defaultValue: 0
      },
      knockback_bonus: {
        type: DataTypes.DOUBLE,
        defaultValue: 0,
      },
      block_break_speed_bonus: {
        type: DataTypes.DOUBLE,
        defaultValue: 0,
      },

    }, {
      tableName: 'stat_effects',
      timestamps: false,
      schema: 'minecraft' // ⚠️ если у тебя таблица в схеме minecraft
    });
  
    return StatEffect;
  };
  