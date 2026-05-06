import { Model, DataTypes, Sequelize } from 'sequelize';

class UserNotification extends Model {
  public id!: number;
  public userId!: number;
  public generalNotifications?: boolean;
  public enablePushNotification?: boolean | null;
  public transactions?: boolean | null;
  public goalUpdates?: boolean | null;
  public partnerOffer?: boolean | null;
  public completedGoals?: boolean | null;
  public rewardProgress?: boolean | null;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  static associate(models: any) {
    UserNotification.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
  }
}

export default (sequelize: Sequelize) => {
  UserNotification.init({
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
      }
    },
    enablePushNotification: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    },
    generalNotifications: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    },
    transactions: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    },
    goalUpdates: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    },
    partnerOffer: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    },
    completedGoals: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    },
    rewardProgress: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    }
  }, {
    sequelize,
    modelName: 'UserNotification',
    tableName: 'user_notifications',
    timestamps: true,
  });

  return UserNotification;
};
