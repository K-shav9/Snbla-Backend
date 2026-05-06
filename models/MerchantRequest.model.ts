import { Model, DataTypes, Sequelize } from 'sequelize';

class MerchantRequest extends Model {
  public id!: number;
  public fullName!: string;
  public lastName!: string;
  public businessEmail!: string;
  public mobileNumber!: string;
  public whichBestDescribesYou!: string;
  public description!: string;
}

export default (sequelize: Sequelize) => {
  MerchantRequest.init({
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
          msg: "Full name is required.",
        },
      },
    },
    lastName: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        notEmpty: {
          msg: "Last name is required.",
        },
      },
    },
    businessEmail: {
      type: DataTypes.STRING,
      allowNull: false,
      // unique: {
      //   name: 'unique_business_email',
      //   msg: "Business email must be unique.",
      // },
      validate: {
        isEmail: {
          msg: "Please provide a valid email address.",
        },
      },
    },
    mobileNumber: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        notEmpty: {
          msg: "Mobile number is required.",
        },
        isNumeric: {
          msg: "Mobile number must contain only numbers.",
        },
      },
    },
    describesYou: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        notEmpty: {
          msg: "This field is required.",
        },
      },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      validate: {
        notEmpty: {
          msg: "Description is required.",
        },
      },
    },
  }, {
    sequelize,
    modelName: 'MerchantRequest',
    tableName: 'merchant_requests',
    timestamps: true, // Includes createdAt and updatedAt
  });

  return MerchantRequest;
};
