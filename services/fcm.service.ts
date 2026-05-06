import { db } from '../config/database';
import { dynamicQueryService } from './common.service';

const createNotificationService = async (lang: string, notificationData: any) => {
    const { userId, title, message, notificationType = "push", type, data } = notificationData;

    // Ensure required fields are present
    if (!userId || !title || !message ) {
        throw new Error("Missing required fields: userId, title, message are required.");
    }

    // Send the notification via Firebase
    try {
        const addNotification = await db.Notification.create({
            userId,
            title,
            message,
            notificationType,
            type,
            isRead: false
        });

        return { success: true, message: "Notifications saved successfully", data: addNotification?.dataValues };  // Return the saved notification
    } catch (dbError: any) {
        console.error("Failed to save notification to DB:", dbError.message);
    }


    return { success: true, message: "Notifications saved successfully" };
};


// Update Notification Service
const updateNotificationService = async (notificationId: number, updates: any) => {
    const { title, message, isRead, type, notificationType } = updates;

    // Find the notification by its primary key
    const notification = await db?.Notification?.findByPk(notificationId);
    if (!notification) throw new Error("Notification not found");

    // Update fields if provided in the updates object
    if (title) notification.title = title;
    if (message) notification.message = message;
    if (isRead !== undefined) notification.isRead = isRead;
    if (type) notification.type = type;
    if (notificationType) notification.notificationType = notificationType;

    // Save the updated notification to the database
    let updatedNotification = await notification.save();

    return updatedNotification;
};

// Delete Notification Service
const deleteNotificationService = async (userId: number) => {
    // Find the notification by its primary key
    const notification = await db?.Notification?.findOne({ where: { userId } });
    if (!notification) throw new Error("Notification not found");

    // Delete the notification record
    await notification.destroy();

    return { message: "Notification deleted successfully" };
};


// Delete Notification Service
// const deleteNotificationService = async (userId: number) => {
//     // Find the notification by its primary key
//     const notification = await db?.Notification?.findOne({ where: { userId } });
//     if (!notification) throw new Error("Notification not found");

//     // Delete the notification record
//     await notification.destroy();

//     return { message: "Notification deleted successfully" };
// };

// Get Notifications Service
const getNotificationsService = async (query: any) => {
    const { page = 1, limit = 10, sort = "createdAt", order = "DESC",search='' } = query;

    
   const pipeline={
    include:[
            {
                 model: db.User, 
                as: "user", 
                attributes: ["id", "name", "email", "mobileNumber"], 
            }
        ],
        limit: parseInt(limit),
        page: parseInt(page),
        search,
        searchFields: ["title_en", ],
             
}
    return await dynamicQueryService(db?.Notification,pipeline)
};


// Get Notification by ID Service
const getNotificationByIdService = async (userId: number) => {
    const notification = await db?.Notification?.findAll({ where: { userId : userId , isRead : false }});

    if (!notification) {
        return "Notifications not found"
    };

    return notification;
};

//get notification by merchant id
export const getNotificationByMerchantIdService = async (merchantId: number) => {
    try {
        const notifications = await db.Notification.findAll({
            where: { merchantId },
            order: [['createdAt', 'DESC']], 
        });
        return notifications;
    } catch (error) {
        console.error("Error fetching notifications by merchantId:", error);
        throw new Error("Failed to fetch notifications for the merchant.");
    }
};


// create or save the fcm token for sending notifications
const saveOrUpdateFcmTokenService = async (
    lang: any,
    {
        user_id,
        device_os_version,
        device_model,
        device_manufacturer,
        app_version,
        app_version_name,
        platform,
        language,
        device_id
    }: any
) => {
    try {
        // Check if the device already exists for the user
        const existingDevice = await db?.UserDeviceInfo?.findOne({
            where: { user_id },
        });

        console.log("Existing Device:", existingDevice);

        if (existingDevice) {
            // Update the existing record
            await existingDevice?.update({
                device_os_version,
                device_model,
                device_manufacturer,
                app_version,
                app_version_name,
                platform,
                language,
                device_id,
            });
        } else {
            // Create a new record
            await db?.UserDeviceInfo?.create({
                user_id,
                device_id,
                device_os_version,
                device_model,
                device_manufacturer,
                app_version,
                app_version_name,
                platform,
                language,
            });
        }

        return { success: true, message: "FCM token saved/updated successfully" };
    } catch (error: any) {
        console.error("Failed to save/update FCM token:", error.message);
        return { success: false, message: "Error saving/updating FCM token" };
    }
};


export default {
    createNotificationService,
    updateNotificationService,
    deleteNotificationService,
    getNotificationsService,
    getNotificationByMerchantIdService,
    getNotificationByIdService,
    saveOrUpdateFcmTokenService
}
