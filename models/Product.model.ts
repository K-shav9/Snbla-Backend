import { Model, DataTypes, Sequelize } from 'sequelize';

export interface ProductAttributes {
  id?: number;
  name: string;
  description?: string;
  price: number;
  merchantId: number;
  stock: number;
  images?: string[]; // Array of image URLs
}

export default (sequelize: Sequelize) => {
  class Product extends Model {
    public id?: number;
    public name!: string;
    public description?: string;
    public price!: number;
    public merchantId!: number;
    public stock!: number;
    public images?: string[];

    // Association methods
    static associate(models: any) {
      Product.belongsTo(models.Merchant, { foreignKey: 'merchantId', as: 'merchant' });
    }
  }

  Product.init({
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    price: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    merchantId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'merchants',
        key: 'id',
      },
    },
    stock: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false,
    },
    images: {
      type: DataTypes.STRING,
      allowNull: true,
    }
  }, {
    sequelize,
    modelName: 'Product',
    tableName: 'products',
    timestamps: true,
  });

  return Product;
};
