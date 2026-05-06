import { Model, DataTypes, Sequelize, InferAttributes, InferCreationAttributes, CreationOptional } from 'sequelize';

class MerchantTransaction extends Model<InferAttributes<MerchantTransaction>, InferCreationAttributes<MerchantTransaction>> {
  public id!: CreationOptional<number>; // Auto-incrementing ID (optional during creation)
  public requestedAmount?: number; // Required field
  public paidAmount?: number; // Required field
  public totalAmount?: number; // Required field
  public remark?: string; // Required field
  public status?: string; // Required field
  public merchantId!: number; // Foreign key referencing Merchants table

  static associate(models: any) {
    // Define association with the Merchants table
    MerchantTransaction.belongsTo(models.Merchant, { foreignKey: 'merchantId', as: 'merchant' });
  }
}

export default (sequelize: Sequelize): typeof MerchantTransaction => {
  MerchantTransaction.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      requestedAmount: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },
      // totalAmount: {
      //   type: DataTypes.FLOAT,
      //   allowNull: true,
      // },
      // paidAmount: {
      //   type: DataTypes.FLOAT,
      //   allowNull: true,
      // },
      remark: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      status: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      merchantId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'merchants', // Table name in DB
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
    },
    {
      sequelize,
      modelName: 'MerchantTransaction', // Logical model name in Sequelize
      tableName: 'merchant_transactions', // Physical table name in the database
      timestamps: true,
    }
  );

  return MerchantTransaction;
};
