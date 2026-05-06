import { catchAsyncError } from '../middleware/catchAsyncError';
import { getTranslation } from "../utils/translationHelper";
import fcmService from "../services/fcm.service"
import { firebaseNotificationHandler } from '../utils/firebaseNotificationHandler';
import { db } from "../config/database";


// Add Notification
export const addNotification = catchAsyncError(async (req: any, res: any) => {
    const lang: any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    const userBody = {
        ...req.body,
        userId: req.user.id
    }
    const notification = await fcmService.createNotificationService(lang, userBody);

    return res.status(201).json({
        ...notification,
    });
});

// Update Notification
export const updateNotification = catchAsyncError(async (req: any, res: any) => {
    const lang: any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    const { id } = req.params;
    const notification = await fcmService.updateNotificationService(id, req.body);

    return res.status(200).json({
        success: true,
        message: getTranslation(lang, "notification.success_title"),
        data: { notification },
    });
});

// Delete Notification
export const deleteNotification = catchAsyncError(async (req: any, res: any) => {
    const lang: any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    const { id } = req.params;
    await fcmService.deleteNotificationService(id);

    return res.status(200).json({
        success: true,
        message: getTranslation(lang, "notification.deleted"),
    });
});

// Get All Notifications
export const getNotifications = async (req: any, res: any) => {
    const lang: any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    const { data, pagination } = await fcmService.getNotificationsService(req.query);

    return res.status(200).json({
        success: true,
        message: getTranslation(lang, "notification.getAll"),
        pagination,
        data,
    });
};

// Get Notification by ID
export const getNotificationById = catchAsyncError(async (req: any, res: any) => {
    const user: any = req?.user;
    const {merchantId} = req.query;

    if (!user?.id) {
        return res.status(400).json({ success: false, message: 'User  ID is missing' });
    }

    let lang: any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    if (lang === 'en-US,en;q=0.9,pa;q=0.8') {
        lang = 'en';
    }
    let notification;
    if(merchantId){
        notification = await fcmService.getNotificationByMerchantIdService(merchantId);
    }else{
        notification = await fcmService.getNotificationByIdService(user?.id);
    }
    

    return res.status(200).json({
        success: true,
        message: getTranslation(lang, "notification.success_title"),
        data: notification,
    });
});



//send notification

export const sendNotificationController = async (req: any, res: any) => {

    const { userId, title, body, title_ar, title_en, description_ar, description_en, tokens } = req.body;  // Assuming userId is sent in the request body
    const lang: any = req?.userLang || req.headers["accept-language"] || req.headers["Accept-Language"] || "en";

    const isInterNal: any = req?.userLang
    const user = await db.UserNotification.findOne({ where: { userId } });

    if (!user || !user.enablePushNotification) {
        return isInterNal ? {
            success: false,
            message: getTranslation(lang, "notification.not_found")
        } : res.status(400).json({
            success: false,
            message: getTranslation(lang, "notification.not_found")
        });
    }

    const notifyPayload: any = {
        userLang: lang,
        tokens: tokens,
        ...req?.body,
    }
    const notification = await firebaseNotificationHandler(notifyPayload);

    // if (!notification.success) {
    //     return isInterNal ? {
    //         success: false,
    //         message: getTranslation(lang, "notification.failed"),
    //         error: notification.errorDetails,
    //     } : res.status(500).json({
    //         success: false,
    //         message: getTranslation(lang, "notification.failed"),
    //         error: notification.errorDetails,
    //     });
    // }
    await db.Notification.create({
        userId,
        title_en: lang === 'en' ? title_en : "",
        title_ar: lang === 'ar' ? title_ar : "",
        description_ar: lang === 'ar' ? description_ar : "",
        description_en: lang === 'en' ? description_en : "",
        message: title,
        notificationType: "push",
        isRead: false,
        status: 'sent',
        createdAt: new Date()
    });

    // if(save){
    //     console.log("notification saved successfully",save)
    // }


    return isInterNal ? {
        success: true,
        message: getTranslation(lang, "notification.success"),
        data: notification,
    } : res.status(200).json({
        success: true,
        message: getTranslation(lang, "notification.success"),
        data: notification,
    });
}


