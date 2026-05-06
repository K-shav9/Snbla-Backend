import { Model, DataTypes, Sequelize } from 'sequelize';

class Role extends Model {
  public id!: number;
  public name!: string;

  static associate(models: any) {
    Role.hasMany(models.Admin, { foreignKey: 'roleId' }); // Assuming you have roleId in Admin model
  }
}

export default (sequelize: Sequelize) => {
  Role.init({
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: {
        name: 'unique_role_name',
        msg: "Role name must be unique."  // Custom message for the unique constraint
      },
      validate: {
        isIn: {
          args: [["user", "admin", "merchant"]],
          msg: "Please select a valid role: admin, superAdmin, or clinic."
        }
      }
    }
  }, {
    sequelize, 
    modelName: 'Role',  
    tableName: 'roles',
    timestamps: false 
  });

  return Role;
};
