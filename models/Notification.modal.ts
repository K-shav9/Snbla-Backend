import { Model, DataTypes, Sequelize } from 'sequelize';

export interface NotificationAttributes {
  id?: number;
  userId: number; 
  merchantId:number;
  title: string;
  message:string;
  title_ar:string;
  title_en:string;
  description_en: string; 
   description_ar:string;
   image_url:string;
  isRead?: boolean; 
  type?: string; // Notification category (e.g., "info", "warning", "error")
  status?: string; 
  notificationType: string; // Specific type of notification (e.g., "email", "push", "SMS")
  createdAt?: Date; // Automatically managed by Sequelize
  updatedAt?: Date; // Automatically managed by Sequelize
}

export interface NotificationCreationAttributes extends NotificationAttributes {}

export default (sequelize: Sequelize) => {
  class Notification extends Model {
    public id?: number;
    public userId!: number;
    public merchantId!:number;
    public title!: string;
     public title_ar!: string;
     public title_en!:string;
     public description_en!:string;
     public description_ar!:string;
     public image_url!:string;
    public message!: string;
    public isRead?: boolean;
    public type?: string;
     public status?: string;
    public notificationType!: string;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;

    // Associations
    static associate(models: any) {
      // Each notification belongs to a user
      Notification.belongsTo(models.User, {
        foreignKey: 'userId',
        as: 'user',
        onDelete: 'CASCADE', // Delete notifications when the user is deleted
      });

        Notification.belongsTo(models.Merchant, {
        foreignKey: 'merchantId',
        as: 'merchant',
        onDelete: 'CASCADE', // Delete notifications when the merchant is deleted
      });
    }
  }

  Notification.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'users', // Reference the User table
          key: 'id',
        },
      },
            merchantId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'merchants', // Reference the User table
          key: 'id',
        },
      },
      title: {
        type: DataTypes.STRING,
        allowNull: true,
      },
        message: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      title_en:{
           type: DataTypes.STRING,
        allowNull: false,
      },
      title_ar: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      description_en: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      description_ar: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      image_url: {
    type: DataTypes.STRING(255), // Matches the SQL data type
      allowNull: true,             // Optional, adjust based on your requirements
      },

      isRead: {
        type: DataTypes.BOOLEAN,
        defaultValue: false, // By default, notifications are unread
      },
      type: {
        type: DataTypes.STRING,
        allowNull: true, // Notification category (e.g., "info", "error")
      },
      notificationType: {
        type: DataTypes.STRING,
        allowNull: false, // Specific type (e.g., "email", "push", "SMS")
        validate: {
          isIn: {
            args: [['email', 'push', 'SMS']], // Allowed types
            msg: 'Notification type must be either email, push, or SMS.',
          },
        },
      },
      status: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          isIn: {
            args: [['pending', 'sent', 'failed']], 
            msg: 'Status must be one of: pending, sent, or failed.',
          },
        },
      },
    },
    {
      sequelize,
      modelName: 'Notification',
      tableName: 'notifications',
      timestamps: true, // Automatically handle `createdAt` and `updatedAt`
    }
  );

  return Notification;
};
