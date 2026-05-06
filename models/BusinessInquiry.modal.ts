import { Model, DataTypes, Sequelize } from 'sequelize';

export interface BusinessInquiryAttributes {
  id?: number;
  fullName: string;
  email: string;
  phoneNumber: string;
  industry?: string;
}

export default (sequelize: Sequelize) => {
  class BusinessInquiry extends Model {
    public id?: number;
    public fullName!: string;
    public email!: string;
    public phoneNumber!: string;
    public industry?: string;
  }

  BusinessInquiry.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      fullName: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: {
            msg: "Full Name cannot be empty.",
          },
        },
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          isEmail: {
            msg: "Must be a valid email address.",
          },
          notEmpty: {
            msg: "Email cannot be empty.",
          },
        },
      },
      phoneNumber: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: {
            msg: "Phone Number cannot be empty.",
          },
          isNumeric: {
            msg: "Phone Number must contain only numbers.",
          },
        },
      },
      industry: {
        type: DataTypes.STRING,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'BusinessInquiry',
      tableName: 'business_inquiries',
      timestamps: true, // Tracks createdAt and updatedAt
    }
  );

  return BusinessInquiry;
};
