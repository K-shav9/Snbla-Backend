import { Model, DataTypes, Sequelize } from 'sequelize';

class Payment extends Model {
  public id!: number;
  public walletId!: number;
  public amount!: number;
  public status!: string; // 'pending', 'completed', 'failed'
  public method!: string; // 'credit_card', 'bank_transfer', etc.
  public transactionId!: string; // Reference to external payment transaction
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  static associate(models: any) {
    // Associate Payment with Wallet
    Payment.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
    Payment.belongsTo(models.Merchant, { foreignKey: 'merchantId', as: 'merchant' });
    Payment.belongsTo(models.Wallet, { foreignKey: 'walletId', as: 'wallet' });
  }
}

export default (sequelize: Sequelize) => {
  Payment.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      merchantId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      walletId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      orderId: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      amount: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },
      totalAmount: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },
      hash: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      stack: {
        type: DataTypes.JSON,
        allowNull: true,
      },
      status: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      method: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      goalId: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      goalName: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      paymentType: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      transactionId: {
        type: DataTypes.STRING,
        allowNull: true, // Optional, depending on whether all payments have external transactions
      },
      cardNumber: {
        type: DataTypes.STRING,
        allowNull: true, // Optional, depending on whether all payments have external transactions
      },
      reward: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      // contactName: {
      //   type: DataTypes.STRING,
      //   field: "contactname",
      //   allowNull: true,
      // },
      isRecurring: {
        type: DataTypes.BOOLEAN,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "Payment",
      tableName: "payments",
      timestamps: true,
    }
  );

  return Payment;
};
