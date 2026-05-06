import { Model, DataTypes, Sequelize } from 'sequelize';

class PasswordResetToken extends Model {
  public token!: string;
  public used!: boolean;
  public expiresAt!: Date;
  public adminId!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  static associate(models: any) {
    PasswordResetToken.belongsTo(models.Admin, { foreignKey: 'adminId', as: 'admin', onDelete: 'CASCADE' });
    PasswordResetToken.belongsTo(models.User, { foreignKey: 'userId', as: 'user', onDelete: 'CASCADE' });
  }
}

export default (sequelize: Sequelize) => {
  PasswordResetToken.init({
    token: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    used: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    adminId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'admins', // Assumes your Admin model's table name is 'admins'
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users', // Assumes your Admin model's table name is 'admins'
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
  }, {
    sequelize, 
    modelName: 'PasswordResetToken',  
    tableName: 'password_reset_tokens',
    timestamps: true 
  });

  return PasswordResetToken;
};
