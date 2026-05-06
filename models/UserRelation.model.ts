import { Model, DataTypes, Sequelize } from 'sequelize';

class UserRelation extends Model {
  public id!: number;
  public merchantId!: string; // Identifier for the merchant
  public userId!: number;     // Identifier for the associated user

  static associate(models: any) {
    // Define associations here, if needed
    // Example: Assuming `Merchant` and `User` models exist
    // UserRelation.belongsTo(models.Merchant, { foreignKey: 'merchantId' });
    // UserRelation.belongsTo(models.User, { foreignKey: 'userId' });
  }
}

export default (sequelize: Sequelize) => {
  UserRelation.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      merchantId: {
        type: DataTypes.INTEGER,
        allowNull: true, // Ensuring merchantId is required
        validate: {
          notEmpty: {
            msg: "Merchant ID cannot be empty.",
          },
        },
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: true, // Ensuring userId is required
        validate: {
          notEmpty: {
            msg: "User ID cannot be empty.",
          },
          isInt: {
            msg: "User ID must be an integer.",
          },
        },
      },
    },
    {
      sequelize,
      modelName: 'UserRelation',
      tableName: 'user_relations',
      timestamps: true, // If you want to track createdAt and updatedAt
      indexes: [
        {
          unique: true,
          fields: ['userId', 'merchantId'], // Enforcing uniqueness at the database level
        },
      ],
    }
  );

  return UserRelation;
};
