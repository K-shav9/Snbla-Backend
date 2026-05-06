import { Model, DataTypes, Sequelize } from 'sequelize';
import bcrypt from 'bcrypt';

// Define the saltRounds from environment or default to 10
const saltRounds: number = parseInt(process.env.BCRYPT_SALTROUNDS as string) || 10;

export interface AdminAttributes {
  id?: number;
  email: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  mobileNumber?: string;
  profilePhoto?: string;
  address?: string;
  password: string;
  isActive?: boolean;
  isRead?: boolean;
  dateOfBirth?: string; // Added date of birth field
}

export interface AdminCreationAttributes extends AdminAttributes {
  password: string;
}

export default (sequelize: Sequelize) => {
  class Admin extends Model {
    public id?: number;
    public email?: string;
    public roleId?: number | null;
    public name!: string;
    public firstName?: string;
    public lastName?: string;
    public mobileNumber!: string;
    public profilePhoto?: string;
    public address?: string;
    public password!: string | any;
    public isActive?: boolean;
    public isRead?: boolean;
    public dateOfBirth?: string;

    // Association methods
    static associate(models: any) {
      Admin.hasMany(models.Token, { foreignKey: 'adminId', onDelete: 'CASCADE' });
      Admin.hasMany(models.AuditLog, { foreignKey: 'adminId', onDelete: 'CASCADE' });
      Admin.hasMany(models.PasswordResetToken, { foreignKey: 'adminId', as: 'resetTokens', onDelete: 'CASCADE' });
      Admin.belongsTo(models.Role, { foreignKey: 'roleId', as: 'roles' });
      Admin.belongsTo(models.Merchant, { foreignKey: 'merchantId', as: 'merchant' });
      Admin.hasOne(models.Wallet, { foreignKey: 'adminId', as: 'wallet', onDelete: 'CASCADE' }); // Added wallet association
    }

    // Instance methods
    async login(password: string | any): Promise<boolean> {
      return await bcrypt.compare(password, this.password);
    }

    toSafeObject(): any {
      const userObj = this.get({ plain: true });
      delete (userObj as { password?: string }).password; // Type assertion
      return userObj;
    }
  }

  Admin.init({
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        isEmail: true,
      },
    },
    roleId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'roles',
        key: 'id',
      },
    },
    name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    firstName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    lastName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    mobileNumber: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    profilePhoto: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    address: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    password: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    isRead: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: false,
    },
    dateOfBirth: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  }, {
    sequelize,
    modelName: 'Admin',
    tableName: 'admins',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['email'],
      },
    ],
    hooks: {
      beforeCreate: async (user: Admin) => {
        if (user.password) {
          user.password = await bcrypt.hash(user.password, saltRounds);
        }
      },
      beforeUpdate: async (user: Admin) => {
        if (user.changed('password')) {
          user.password = await bcrypt.hash(user.password, saltRounds);
        }
      },
    },
  });

  return Admin;
};
