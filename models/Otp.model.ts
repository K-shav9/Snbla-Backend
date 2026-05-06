import { Model, DataTypes, Sequelize, InferAttributes, InferCreationAttributes, CreationOptional } from 'sequelize';

class Otp extends Model<InferAttributes<Otp>, InferCreationAttributes<Otp>> {
  public id!: CreationOptional<number>; // Auto-incrementing ID (optional during creation)
  public phoneNumber!: string; // Required field
  public otp!: string; // Required field
  public expiresAt!: Date; // Required field
  public verified!: CreationOptional<boolean>; // Optional, defaults to false

  static associate(models: any) {
    // Define any associations here if necessary
  }
}

export default (sequelize: Sequelize): typeof Otp => {
  Otp.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      phoneNumber: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      otp: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      expiresAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      verified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false, // Default value for verified field
      },
    },
    {
      sequelize,
      modelName: 'Otp', // Logical model name in Sequelize
      tableName: 'otp', // Physical table name in the database
      timestamps: false, // No `createdAt` and `updatedAt` fields
    }
  );

  return Otp;
};
