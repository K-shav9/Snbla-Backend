import { Model, DataTypes, Sequelize } from "sequelize";

class Settings extends Model {
  public id!: number;
  public label!: string;
  public value!: string;

  // static associate(models: any) {
  //   // Settings belongs to a User
  //   // Settings.belongsTo(models.User, { foreignKey: "userId", as: "user" });
  // }
}

export default (sequelize: Sequelize) => {
  Settings.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
   
      label: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      value: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: "Settings",
      tableName: "settings",
      timestamps: true,
      underscored: true,
    }
  );

  return Settings;
};
