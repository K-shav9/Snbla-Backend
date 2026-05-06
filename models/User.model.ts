import { Model, DataTypes, Sequelize } from 'sequelize';
import bcrypt from 'bcrypt';

// Define the saltRounds from environment or default to 10
const saltRounds: number = parseInt(process.env.BCRYPT_SALTROUNDS as string) || 10;

export interface UserAttributes {
  id?: number;
  email?: string;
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
  referralCode?: string;
}

export interface UserCreationAttributes extends UserAttributes {
  password: string;
}

export default (sequelize: Sequelize) => {
  class User extends Model {
    public id?: number;
    public email?: string;
    public roleId?: number | null;
    public name!: string;
    public firstName?: string;
    public lastName?: string;
    public mobileNumber!: string;
    public profilePhoto?: string;
    public address?: string;
    public password?: string | any;
    public isActive?: boolean;
    public isRead?: boolean;
    public dateOfBirth?: string;
    public referralCode?: string;
    public userRank?: string;

    // Association methods
    static associate(models: any) {
      User.hasMany(models.Token, { foreignKey: 'userId', onDelete: 'CASCADE' });
      User.hasMany(models.AuditLog, { foreignKey: 'userId', onDelete: 'CASCADE' });
      User.hasMany(models.PasswordResetToken, { foreignKey: 'userId', as: 'resetTokens', onDelete: 'CASCADE' });
      User.belongsTo(models.Role, { foreignKey: 'roleId', as: 'roles' });
      User.hasOne(models.Merchant, { foreignKey: 'userId', as: 'merchant', onDelete: 'CASCADE' });
      User.hasMany(models.Wallet, { foreignKey: 'userId', as: 'wallets' });
      User.hasMany(models.UserRelation, { foreignKey: 'userId', as: 'userRelations', onDelete: 'CASCADE' });
      User.hasMany(models.Notification, { foreignKey: 'userId', as: 'notifications', onDelete: 'CASCADE' });
      User.hasMany(models.UserNotification, { foreignKey: 'userId', as: 'user_notifications', onDelete: 'CASCADE' });
      User.hasMany(models.UserPlan, { foreignKey: 'userId', as: 'user_plans', onDelete: 'CASCADE' });
      User.hasMany(models.Payment, { foreignKey: 'userId', as: 'payments', onDelete: 'CASCADE' });

      // Referrals associations
      User.hasMany(models.Referral, { foreignKey: 'userId', as: 'referralsMade' }); // Referrer
      User.hasMany(models.Referral, { foreignKey: 'referredUserId', as: 'referralsReceived' }); // Referred
      User.hasMany(models.ReferralCredited, { foreignKey: 'user_id', as: 'referralCredits' }); // Referral credits
      User.hasMany(models.ReferralTransaction, { foreignKey: 'referral_owner_id', as: 'referralTransactionsTo' }); // Referral transactions
      User.hasMany(models.ReferralTransaction, { foreignKey: 'referral_claimed_by', as: 'referralTransactionsBy' }); // Referral transactions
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

  User.init({
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    roleId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'roles',
        key: 'id',
      },
    },
    referredBy: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    isWalletCreated: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    },
    isApproved: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    state: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    zipCode: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    country: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    city: {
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
    userRank: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    referralCode: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: {
        name: 'unique_referral_code',
        msg: "Referral code must be unique.",
      },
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
      allowNull: true
    },
    gender: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    userName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  }, {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    timestamps: true,
    paranoid: true,
    hooks: {
      beforeCreate: async (user: User) => {
        if (user.password) {
          user.password = await bcrypt.hash(user.password, saltRounds);
        }
      },
      beforeUpdate: async (user: User) => {
        if (user.password && user.changed('password')) {
          user.password = await bcrypt.hash(user.password, saltRounds);
        }
      },
    }
  });

  return User;
};
