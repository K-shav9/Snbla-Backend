import { Model, DataTypes, Sequelize } from 'sequelize';

export interface FAQAttributes {
  id?: number;
  title_en: string;
  answer_en: string;
  title_ar: string;
  answer_ar: string;
}

export default (sequelize: Sequelize) => {
  class FAQ extends Model {
    public id?: number;
    public title_en!: string;
    public answer_en!: string;
    public title_ar!: string;
    public answer_ar!: string;
  }

  FAQ.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      title_en: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: {
            msg: 'title_en cannot be empty.',
          },
        },
      },
      answer_en: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
          notEmpty: {
            msg: 'answer_en cannot be empty.',
          },
        },
      },
      title_ar: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: {
            msg: 'title_ar cannot be empty.',
          },
        },
      },
      answer_ar: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
          notEmpty: {
            msg: 'answer_ar cannot be empty.',
          },
        },
      },
    },
    {
      sequelize,
      modelName: 'FAQ',
      tableName: 'faqs',
      timestamps: true, // Adds createdAt and updatedAt
    }
  );

  return FAQ;
};
