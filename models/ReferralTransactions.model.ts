import { Model, DataTypes, Sequelize } from 'sequelize';

class ReferralTransactions extends Model {
 public id!: number;
  public referral_owner_id!: number;
  public referral_claimed_by!: number;
  static associate(models: any) {
    // Assuming a Referral belongs to a User (referrer) and a referred User
    ReferralTransactions.belongsTo(models.User, { foreignKey: 'referral_owner_id', as: 'referralOwner' });
    ReferralTransactions.belongsTo(models.User, { foreignKey: 'referral_claimed_by', as: 'referralClaimedBy' });
    // Referral.belongsTo(models.User, { foreignKey: 'referredUserId', as: 'referredUser' });
  }
}

export default (sequelize: Sequelize) => {
  ReferralTransactions.init({
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    referral_owner_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      // references: {
      //   model: 'referral_master',  // Must match the actual table name in PostgreSQL
      //   key: 'user_id',  // Must be PRIMARY KEY or UNIQUE in referral_master
      // },
      // onDelete: 'CASCADE',
      // onUpdate: 'CASCADE',
    },    
    referral_claimed_by: {
      type: DataTypes.INTEGER,
      allowNull: false,
      //   references: {
    //     model: 'users', // Assuming users table
    //     key: 'id'
    //   },
    //   onDelete: 'CASCADE',
    //   onUpdate: 'CASCADE'
    },

  }, {
    sequelize,
    modelName: 'ReferralTransactions',
    tableName: 'referral_transactions',
    timestamps: true, // Enable createdAt and updatedAt
    underscored: true // Use snake_case for database column names
  });

  return ReferralTransactions;
};
