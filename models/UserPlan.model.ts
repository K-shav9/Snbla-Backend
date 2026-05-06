import { Model, DataTypes, Sequelize } from 'sequelize';

class UserPlan extends Model {
  public id!: number;
  public userId!: number;       // Identifier for the associated user
  public merchantId?: number;
  public plan!: string;         // The plan associated with the user
  public isActive!: boolean;    // Whether the plan is active or not
  public isRecurring?: boolean;
  public isRecurringStatus?: boolean;
  public nextPaymentOnDate?: string;
  public paymentStartDate?: string;
  public frequency?: string;

  static associate(models: any) {
    // Define associations here, if needed
    // Example: Assuming `User` model exists
    UserPlan.belongsTo(models.User, { foreignKey: 'userId' });
    UserPlan.belongsTo(models.Merchant, { foreignKey: 'merchantId' });
  }
}

export default (sequelize: Sequelize) => {
  UserPlan.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      merchantId: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      goalId: {
        type: DataTypes.INTEGER,
        allowNull:true
      },
      isRecurring: {
        type: DataTypes.BOOLEAN,
        allowNull: true
      },
      isRecurringStatus: {
        type: DataTypes.BOOLEAN,
        allowNull: true
      },
      paymentStartDate: {
        type: DataTypes.STRING,
        allowNull: true
      },
      nextPaymentOnDate: {
        type: DataTypes.STRING,
        allowNull: true
      },
      frequency: {
        type: DataTypes.STRING,
        allowNull: true
      },
      plan: {
        type: DataTypes.JSON,
        allowNull: true,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
    },
    {
      sequelize,
      modelName: 'UserPlan',
      tableName: 'user_plans',
      timestamps: true, // To track createdAt and updatedAt
    }
  );

  return UserPlan;
};
