import { Model, DataTypes, Sequelize } from 'sequelize';

class Referral extends Model {
  public id!: number;
  public userId!: number;
  public referredUserId!: number;
  public referralCode!: string;
  public status!: string;

  static associate(models: any) {
    // Assuming a Referral belongs to a User (referrer) and a referred User
    Referral.belongsTo(models.User, { foreignKey: 'userId', as: 'referrer' });
    Referral.belongsTo(models.User, { foreignKey: 'referredUserId', as: 'referredUser' });
  }
}

export default (sequelize: Sequelize) => {
  Referral.init({
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users', // Refers to the Users table
        key: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    },
    referredUserId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users', // Refers to the Users table
        key: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    },
    referralCode: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: {
        name: 'unique_referral_code',
        msg: "Referral code must be unique."
      },
      validate: {
        notEmpty: {
          msg: "Referral code is required."
        }
      }
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isIn: {
          args: [["pending", "accepted", "declined"]],
          msg: "Status must be one of the following: pending, accepted, or declined."
        }
      }
    }
  }, {
    sequelize,
    modelName: 'Referral',
    tableName: 'referrals',
    timestamps: true, // Enable createdAt and updatedAt
    underscored: true // Use snake_case for database column names
  });

  return Referral;
};
