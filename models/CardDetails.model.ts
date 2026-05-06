import { Model, DataTypes, Sequelize, InferAttributes, InferCreationAttributes, CreationOptional } from 'sequelize';

class CardDetails extends Model<InferAttributes<CardDetails>, InferCreationAttributes<CardDetails>> {
  public id!: CreationOptional<number>;
  public userId!: number; // Associated user ID
  public cardNumber!: string; // Encrypted card number
  public expiryMonth!: string;
  public expiryYear!: string;
  public cvv!: string;

  static associate(models: any) {
    CardDetails.belongsTo(models.User, { foreignKey: 'userId' });
  }
}

export default (sequelize: Sequelize): typeof CardDetails => {
  CardDetails.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      cardNumber: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      expiryMonth: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      expiryYear: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      cvv: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: 'CardDetails',
      tableName: 'card_details',
      timestamps: false,
    }
  );

  return CardDetails;
};
