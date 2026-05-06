import { Model, DataTypes, Sequelize } from 'sequelize';

class Token extends Model {
  public id!: number;
  public token!: string;
  public adminId!: number;

  static associate(models: any) {
    Token.belongsTo(models.Admin, { foreignKey: 'adminId', onDelete: 'CASCADE' });
    Token.belongsTo(models.User, { foreignKey: 'userId', onDelete: 'CASCADE' });
  }
}

export default (sequelize: Sequelize) => {
  Token.init({
    token: {
      type: DataTypes.STRING,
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
    modelName: 'Token',  
    tableName: 'tokens',
    timestamps: true 
  });

  return Token;
};
