import { Model, DataTypes, Sequelize } from 'sequelize';

export interface PlanAttributes {
  id?: number;
  merchantId: number; // Reference to the associated merchant
  pageTitle?: string; // Title for the plan's page
  demoVideo?: string; // URL for the demo video
  everyTimeDeposit?: number; // Amount required for every deposit
  everyDepositEarn?: number; // Earnings from every deposit
  promoPicture?: string; // URL for the promotional picture
  offerEarning?: number; // Earnings from offers
  price?: number; // Earnings from offers
  offOnRecurring?: number; // Discount on recurring plans
}

// This modal refers to merchant offer pages
export default (sequelize: Sequelize) => {
  class Plan extends Model {
    public id?: number;
    public merchantId!: number;
    public pageTitle?: string;
    public demoVideo?: string;
    public everyTimeDeposit?: number;
    public everyDepositEarn?: number;
    public promoPicture?: string;
    public thumbNailImage?: string;
    public offerEarning?: number;
    public category?: string;
    public groupBy?: string;
    public price?: number;

    // Association methods
    static associate(models: any) {
      Plan.belongsTo(models.Merchant, { foreignKey: 'merchantId', as: 'merchant' }); // Association with Merchant
    }
  }

  Plan.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      merchantId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'merchants', // Assumes the Merchant model's table name is 'merchants'
          key: 'id',
        },
        onDelete: 'CASCADE', // Ensures associated plans are deleted if the merchant is deleted
      },
      pageTitle: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      demoVideo: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      everyTimeDeposit: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },
      everyDepositEarn: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },
      promoPicture: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      thumbNailImage: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      offerEarning: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },
      category: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      groupBy: {
        type: DataTypes.STRING,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'Plan',
      tableName: 'plans',
      timestamps: true,
    }
  );

  return Plan;
};
