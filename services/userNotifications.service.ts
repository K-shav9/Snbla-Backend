import { firebaseNotificationHandler } from "../utils/firebaseNotificationHandler";
import {db} from '../models/index'
import { getTranslation } from "../utils/translationHelper";
import { updateNotificationStatusInternal } from "../utils/notificationUpdate";
import { CloudWatchLogs } from "aws-sdk";

// Create User Notification
const createUserNotification = async (data: any) => {
  try {
    const notification = await db.UserNotification.create(data);
    return { success: true, data: notification };
  } catch (error: any) {
    console.error("Error creating user notification:", error);
    return { success: false, message: error.message };
  }
};

// Update User Notification
const updateUserNotification = async (userId: number, updates: any) => {
  try {
    const notification = await db.UserNotification.findOne({ where: { userId } });
    if (!notification) {
      return { success: false, message: "Notification settings not found for this user" };
    }
    await notification.update(updates);
    return { success: true, data: notification };
  } catch (error: any) {
    console.error("Error updating user notification:", error);
    return { success: false, message: error.message };
  }
};

// Get User Notification by User ID
const getUserNotification = async (userId: number) => {
  try {
    const notification = await db.UserNotification.findOne({ where: { userId } });
    if (!notification) {
      return { success: false, message: "Notification settings not found" };
    }
    return { success: true, data: notification };
  } catch (error: any) {
    console.error("Error fetching user notification:", error);
    return { success: false, message: error.message };
  }
};

// Delete User Notification
const deleteUserNotification = async (userId: number) => {
  try {
    const deletedCount = await db.UserNotification.destroy({ where: { userId } });
    if (deletedCount === 0) {
      return { success: false, message: "No notification settings found to delete" };
    }
    return { success: true, message: "Notification settings deleted successfully" };
  } catch (error: any) {
    console.error("Error deleting user notification:", error);
    return { success: false, message: error.message };
  }
};

const adminNotification = async (lang:any,notificationData:any) => {
    try {
  
      const { platform, appVersion, title_en,title_ar,description_ar,description_en , image_url, notificationType } = notificationData;
        const users = await db.UserDeviceInfo.findAll({
            where: { platform: platform, app_version_name:appVersion },
            attributes: ["user_id", "device_id"],
        });
   

        if (!users.length) {
            return { success: false, message: getTranslation(lang,"notification.user_not_found") };
        }

        const fcmTokens = users.map(user => user.device_id).filter(Boolean);


    const notifyPayload:any = {
        userLang: lang,
           tokens: fcmTokens,
            title_en,
            title_ar,
            description_en,
            description_ar,
            image_url,
            notificationType,
    }
        
        // Send notification using Firebase
        const notificationResponse = await firebaseNotificationHandler(notifyPayload);  

       const notificationsToSave = users.map((user,index) => ({
            userId: user.user_id, 
            title_en,
            title_ar,
            description_en,
            description_ar,
            isRead: false,  
            notificationType:'push',
             status: notificationResponse.responses[index]?.success ? 'sent' : 'failed',
     
        }));

        console.log("notification to save",notificationsToSave)
        const savedNotifications = await db.Notification.bulkCreate(notificationsToSave);


        if (savedNotifications.length > 0) {
            console.log("Notifications saved successfully!");
        } else {
            console.log(" No notifications were saved.");
        }
        

        return { success: true, data: notificationResponse };
    } catch (error:any) {
        return { success: false, error: error.message };
    }
};


export default {
  createUserNotification,
  updateUserNotification,
  getUserNotification,
  deleteUserNotification,
  adminNotification
};
