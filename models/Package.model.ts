import { Model, DataTypes, Sequelize } from 'sequelize';

export interface PackageAttributes {
  id?: number;
  title: string; // Title of the package
  totalAmount: number; // Total amount for the package
  offerPercentage: number; // Offer percentage for the package
  saveOnEveryDepo: number; // Amount saved on every deposit
  recurringOff: number; // Discount on recurring payments
  merchantId: number; // Reference to the associated merchant
  icon?: string; // Icon for the package (URL or path)
  category?: string; // Category of the package (e.g., "Premium", "Standard", etc.)
}

export default (sequelize: Sequelize) => {
  class Package extends Model {
    public id?: number;
    public title!: string;
    public totalAmount!: number;
    public offerPercentage!: number;
    public saveOnEveryDepo?: number;
    public isRecurring?: boolean;
    public recurringOff!: number;
    public merchantId!: number;
    public icon?: string; // Icon URL or path
    public category?: string; // Category of the package
    public recurringPaymentDate?: string; // Category of the package

    // Association methods
    static associate(models: any) {
      Package.belongsTo(models.Merchant, { foreignKey: 'merchantId', as: 'merchant' }); // Association with Merchant
      Package.belongsTo(models.User, { foreignKey: 'userId', as: 'users' }); // Association with Merchant
    }
  }

  Package.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      title: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      totalAmount: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      offerPercentage: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      saveOnEveryDepo: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },
      recurringOff: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },
      isRecurring: {
        type: DataTypes.BOOLEAN,
        allowNull: true,
      },
      isWeekly: {
        type: DataTypes.BOOLEAN,
        allowNull: true,
      },
      isDaily: {
        type: DataTypes.BOOLEAN,
        allowNull: true,
      },
      isMonthly: {
        type: DataTypes.BOOLEAN,
        allowNull: true,
      },
      recurringPaymentDate: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      merchantId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'merchants', // Assumes the Merchant model's table name is 'merchants'
          key: 'id',
        },
        onDelete: 'CASCADE', // Ensures associated packages are deleted if the merchant is deleted
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'users', // Assumes the Merchant model's table name is 'merchants'
          key: 'id',
        },
        onDelete: 'CASCADE', // Ensures associated packages are deleted if the merchant is deleted
      },
      icon: {
        type: DataTypes.STRING,
        allowNull: true, // Optional, may store a URL or file path for the icon
      },
      category: {
        type: DataTypes.STRING,
        allowNull: true, // Optional, used for categorizing packages
      },
    },
    {
      sequelize,
      modelName: 'Package',
      tableName: 'packages',
      timestamps: true,
    }
  );

  return Package;
};
