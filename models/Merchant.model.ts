import { Model, DataTypes, Sequelize } from 'sequelize';

export interface MerchantAttributes {
  id?: number;
  name: string;
  description?: string;
  website?: string;
  brandLogo?: string;
  productInfo?: string;
  userId?: number;
}

export default (sequelize: Sequelize) => {
  class Merchant extends Model {
    public id?: number;
    public name!: string;
    public description?: string;
    public website?: string;
    public brandLogo?: string;
    public productInfo?: string;
    public secretKey?: string;
    public merchantKey?: string;
    public businessName?: string;
    public commercialRegistrationNumber?: string;
    public whichBestDescribesYou?: string;
    public userId?: number;
    public lastName?: string;
    public firstName?: string;
    public ibanNumber?: string;
    public unifiedNumber?: string;
    public vatNumber?: string;
    public mobileNumber?: string;
    public businessEmail?: string;
    public businessAddress?: string;
    public category?: string;
    public logo?: string;
    public bankCertificate?: string;
    public crCertificate?: string;
    public delegationLetter?: string;
    public vatCertificate?: string;

    static associate(models: any) {
      Merchant.hasMany(models.Product, { foreignKey: 'merchantId', as: 'products' });
      Merchant.hasMany(models.Wallet, { foreignKey: 'merchantId', as: 'wallet' });
      Merchant.hasOne(models.Plan, { foreignKey: 'merchantId', as: 'plan' });
      Merchant.hasOne(models.Package, { foreignKey: 'merchantId', as: 'package' });
      Merchant.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
    }
  }

  Merchant.init({
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    website: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    businessName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    secretKey: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    commercialRegistrationNumber: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    merchantKey: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    brandLogo: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    productInfo: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    whichBestDescribesYou: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: true, // Set to `false` if userId is required
      references: {
        model: 'users', // Assumes the User model's table name is 'users'
        key: 'id',
      }
    },
    ibanNumber: { type: DataTypes.STRING, allowNull: true },
    unifiedNumber: { type: DataTypes.STRING, allowNull: true },
    vatNumber: { type: DataTypes.STRING, allowNull: true },
    mobileNumber: { type: DataTypes.STRING, allowNull: true },
    businessEmail: { type: DataTypes.STRING, allowNull: true },
    category: { type: DataTypes.STRING, allowNull: true },
    businessAddress: { type: DataTypes.STRING, allowNull: true },
    bankCertificate: { type: DataTypes.STRING, allowNull: true },
    crCertificate: { type: DataTypes.STRING, allowNull: true },
    delegationLetter: { type: DataTypes.STRING, allowNull: true },
    vatCertificate: { type: DataTypes.STRING, allowNull: true },
  }, {
    sequelize,
    modelName: 'Merchant',
    tableName: 'merchants',
    timestamps: true,
  });

  return Merchant;
};
