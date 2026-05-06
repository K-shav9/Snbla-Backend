import { Model, DataTypes, Sequelize } from "sequelize";

export interface NewsletterSubscriberAttributes {
  id?: number;
  email: string; // Subscriber's email
  subscribedAt?: Date; // Date of subscription
}

export default (sequelize: Sequelize) => {
  class NewsletterSubscriber extends Model {
    public id?: number;
    public email!: string;
    public subscribedAt?: Date;
  }

  NewsletterSubscriber.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true, // Prevent duplicate subscriptions
        validate: { isEmail: true }, // Ensure valid email format
      },
      subscribedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW, // Automatically set subscription time
      },
    },
    {
      sequelize,
      modelName: "NewsletterSubscriber",
      tableName: "newsletter_subscribers",
      timestamps: true, 
    }
  );

  return NewsletterSubscriber;
};
