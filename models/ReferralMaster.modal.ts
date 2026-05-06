import { Model, DataTypes, Sequelize } from 'sequelize';

class ReferralMaster extends Model {
  public id!: number;
  public userId!: number;
  public referralCode!: string;


  static associate(models: any) {
    // Assuming a Referral belongs to a User (referrer) and a referred User
    ReferralMaster.belongsTo(models.User, { foreignKey: 'userId', as: 'referrer' });
    // Referral.belongsTo(models.User, { foreignKey: 'referredUserId', as: 'referredUser' });
  }
}

export default (sequelize: Sequelize) => {
  ReferralMaster.init({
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

  }, {
    sequelize,
    modelName: 'ReferralMaster',
    tableName: 'referral_master',
    timestamps: true, // Enable createdAt and updatedAt
    underscored: true // Use snake_case for database column names
  });

  return ReferralMaster;
};
