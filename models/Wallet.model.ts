// models/Wallet.model.ts
import { Model, DataTypes, Sequelize } from 'sequelize';

class Wallet extends Model {
  public id!: number;
  public adminId!: number;
  public balance!: number;
  public method!: string; // 'credit' or 'debit'
  public voucherCode!: string | null;
  public isGoalCompleted!:boolean;
  public isFirstTransaction!: boolean;
  public isVoucherEnabled!: boolean; 
  public readonly updatedAt!: Date;

  static associate(models: any) {
    Wallet.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
    Wallet.belongsTo(models.Merchant, { foreignKey: 'merchantId', as: 'merchants' });
    // Wallet.belongsTo(models.UserPlan, { foreignKey: 'userPlan', as: 'user_plans' });
  }
}

export default (sequelize: Sequelize) => {
  Wallet.init({
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    merchantId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'merchants',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    userPackage: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    balance: {
      type: DataTypes.FLOAT,
      defaultValue: 0.0,
      allowNull: false,
    },
    investedAmount: {
      type: DataTypes.FLOAT,
      defaultValue: 0.0,
      allowNull: true,
    },
    lastGoal: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    isGoalCompleted: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    },
    overGoalAmount: {
      type: DataTypes.FLOAT,
      defaultValue: 0.0,
      allowNull: true,
    },
    targetAmount: {
      type: DataTypes.FLOAT,
      defaultValue: 0.0,
      allowNull: false,
    },
    remainingAmount: {
      type: DataTypes.FLOAT,
      defaultValue: 0.0,
      allowNull: true,
    },
    reward: {
      type: DataTypes.FLOAT,
      defaultValue: 0.0,
      allowNull: true,
    },
    percentageOff: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    referralBonus: {
      type: DataTypes.FLOAT,
      defaultValue: 0.0,
      allowNull: true,
    },
    redeemedAmount: {
      type: DataTypes.FLOAT,
      defaultValue: 0.0,
      allowNull: true,
    },
    voucherRedeemed: {
      type: DataTypes.FLOAT,
      defaultValue: 0.0,
      allowNull: true,
    },
    orderId: {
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
    status: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    method: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    isRecurring: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    },
    isRedemptionCompleted: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    },
      voucherCode: {
        type: DataTypes.STRING,
        allowNull: true,
      },
       isFirstTransaction: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      allowNull: false,
    },
      isVoucherEnabled: {
        type: DataTypes.BOOLEAN,
        allowNull: true,
      }
  }, {
    sequelize,
    modelName: 'Wallet',
    tableName: 'wallets',
    timestamps: true,
  });

  return Wallet;
};
