import { Model, DataTypes, Sequelize } from 'sequelize';

class ReferralCredited extends Model {
  public id!: number;
   public ref_transaction_id!: number;
  public user_id!: number;
  public amount!: number;
  public type!: boolean;

  static associate(models: any) {
    // Assuming a Referral belongs to a User (referrer) and a referred User
    ReferralCredited.belongsTo(models.User, { foreignKey: 'user_id', as: 'referrer' });
    
  }
}

export default (sequelize: Sequelize) => {
  ReferralCredited.init({
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    ref_transaction_id: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users', // Refers to the Users table
        key: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    },
    amount: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    type: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
    },
    status: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  }, {
    sequelize,
    modelName: 'ReferralCredited',
    tableName: 'referral_credited',
    timestamps: true, // Enable createdAt and updatedAt
    underscored: true // Use snake_case for database column names
  });

  return ReferralCredited;
};
