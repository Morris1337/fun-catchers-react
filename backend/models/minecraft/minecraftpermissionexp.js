module.exports = (sequelize, DataTypes) => {
  const MinecraftPermissionEXP = sequelize.define('MinecraftPermissionEXP', {
    permission: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    required_exp: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    required_class: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  }, {
    tableName: 'minecraft_permission_exp',
    schema: 'minecraft',
    timestamps: false,
  });

  return MinecraftPermissionEXP;
};
