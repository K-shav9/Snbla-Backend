import { Model, DataTypes, Sequelize, InferAttributes, InferCreationAttributes, CreationOptional } from 'sequelize';

class UserDeviceInfo extends Model<InferAttributes<UserDeviceInfo>, InferCreationAttributes<UserDeviceInfo>> {
  public user_id!: CreationOptional<number>;
  public device_id!: string;
  public device_os_version!: string;
  public device_model!: string;
  public device_manufacturer!: string;
  public app_version!: string;
  public app_version_name!: string;
  public platform!: string;
  public language!: string;

  // Association methods
  static associate(models: any) {
    UserDeviceInfo.belongsTo(models.User, { foreignKey: 'user_id' });
  }
}

export default (sequelize: Sequelize): typeof UserDeviceInfo => {
  UserDeviceInfo.init(
    {
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      device_id: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      device_os_version: {
        type: DataTypes.STRING,
        allowNull: true, // Optional field
      },
      device_model: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      device_manufacturer: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      app_version: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      app_version_name: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      platform: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      language: {
        type: DataTypes.STRING,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'UserDeviceInfo',
      tableName: 'user_device_info',
      timestamps: true,
    }
  );

  return UserDeviceInfo;
};
