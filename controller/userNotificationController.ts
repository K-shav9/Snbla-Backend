import { catchAsyncError } from '../middleware/catchAsyncError';
import { getTranslation } from "../utils/translationHelper";
import userNotificationService from "../services/userNotifications.service";
import userService from '../services/user.service';

// Add Notification
export const createOrUpdateUserNotification = catchAsyncError(async (req: any, res: any) => {
    const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    const userBody = {
        ...req.body,
        userId: req.user.id
    };

    // Check if notification settings already exist for the user
    const existingNotification = await userNotificationService.getUserNotification(req.user.id);

    let notification:any;
    if (existingNotification?.data) {
        // Update existing notification
        notification = await userNotificationService.updateUserNotification(req.user.id, userBody);
    } else {
        // Create new notification
        notification = await userNotificationService.createUserNotification(userBody);
    }

    return res.status(notification.success ? 200 : 400).json({
        success: notification.success,
        message: notification.success
            ? getTranslation(lang, existingNotification?.data ? "general.updated" : "general.created")
            : notification.message,
        data: notification.data,
    });
});


// Update Notification
export const updateUserNotification = catchAsyncError(async (req: any, res: any) => {
    const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    const { userId } = req.params;
    const notification = await userNotificationService.updateUserNotification(Number(userId), req.body);

    return res.status(200).json({
        success: notification.success,
        message: notification.success ? getTranslation(lang, "notification.updated") : notification.message,
        data: notification.data,
    });
});

// Delete Notification
export const deleteUserNotification = catchAsyncError(async (req: any, res: any) => {
    const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    const { userId } = req.params;
    const result = await userNotificationService.deleteUserNotification(Number(userId));

    return res.status(200).json({
        success: result.success,
        message: getTranslation(lang, result.message),
    });
});

// Get Notification by User ID
export const getUserNotificationByUserId = catchAsyncError(async (req: any, res: any) => {
    const user: any = req?.user;
    if (!user?.id) {
        return res.status(400).json({ success: false, message: 'User ID is missing' });
    }

    let lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    if (lang === 'en-US,en;q=0.9,pa;q=0.8') {
        lang = 'en';
    }
    const notification = await userNotificationService.getUserNotification(user?.id);

    return res.status(200).json({
        success: notification.success,
        message: notification.success ? getTranslation(lang, "notification.found") : notification.message,
        data: notification.data,
    });
});

// Get User waiting list by User ID
export const getUserWaitingListId = catchAsyncError(async (req: any, res: any) => {
    const user: any = req?.user;
    if (!user?.id) {
        return res.status(400).json({ success: false, message: 'User ID is missing' });
    }

    let lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    if (lang === 'en-US,en;q=0.9,pa;q=0.8') {
        lang = 'en';
    }
    const notification = await userService.getUserRankingAndWaitingList(user?.id);

    return res.status(200).json({
        success: notification.success,
        message: notification.success ? getTranslation(lang, "general.success") : notification.message,
        data: notification.data,
    });
});
// Get User Ranking by User ID
export const getUserRankingListId = catchAsyncError(async (req: any, res: any) => {
    const user: any = req?.user;
    if (!user?.id) {
        return res.status(400).json({ success: false, message: 'User ID is missing' });
    }

    let lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    if (lang === 'en-US,en;q=0.9,pa;q=0.8') {
        lang = 'en';
    }
    const notification = await userService.getUserRankingList(user?.id);

    return res.status(200).json({
        success: notification.success,
        message: notification.success ? getTranslation(lang, "general.success") : notification.message,
        data: notification.data,
    });
});

// user referral rdemptions 
export const usereferralRedemptionController = catchAsyncError(async (req: any, res: any) => {
    const user: any = req?.user;

    let lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    if (lang === 'en-US,en;q=0.9,pa;q=0.8') {
        lang = 'en';
    }
    const userBody:any = {
        ...req?.user,
        ...req.body,
        referralOwnerId: req?.user?.id
    }
    
    const notification = await userService.redeemReferralBonus(lang, userBody);

    return res.status(200).json({
        success: notification.success,
        message: notification.success ? getTranslation(lang, "general.success") : notification.message,
        data: notification.data,
    });
});

// user referral rdemptions 
export const userRedemptionDataController = catchAsyncError(async (req: any, res: any) => {
    const user: any = req?.user;

    let lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    if (lang === 'en-US,en;q=0.9,pa;q=0.8') {
        lang = 'en';
    }
    const userBody:any = {
        ...user,
        ...req.query,
        referralOwnerId: user?.id
    }
    
    const notification = await userService.getReferralBonus(lang, userBody);

    return res.status(200).json({
        success: notification.success,
        message: notification.success ? getTranslation(lang, "general.success") : notification.message,
        data: notification.data,
    });
});

//add admin notification

export const adminNotification=catchAsyncError(async(req:any,res:any)=>{
     let lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    const { platform, appVersion, title_en,title_ar,description_en ,description_ar,notificationType,image_url } = req.body;
 

    if (!platform || !appVersion ) {
        return res.status(400).json({ success: false, message: "Missing required fields." });
    }
        const notificationData = {
            lang,
            platform,
            appVersion,
            title_en,
            title_ar,
            description_en,
            description_ar,
            notificationType,
            image_url
            };

    const notificationResponse = await userNotificationService.adminNotification(lang,notificationData);
         
    if (!notificationResponse.success) {
        return res.status(500).json({ 
            success: false, 
            message: getTranslation(lang,notificationResponse.message || "notification.failed"), 
       });
    }

    res.status(200).json({
        success: true,
        message:getTranslation(lang,"notification.success"),
        data: notificationResponse,
    });
})