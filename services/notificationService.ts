import { token } from "morgan";
import {db} from "../config/database"
import { sendNotificationController } from "../controller/fcmController";

export const WalletUpdateNotification = async (payloadData: any, lang:string, res: any) => {
    try {
        const { userId, isWalletCmpleted ,merchantId}:any = payloadData;
        const userNotification:any = await db.UserNotification.findOne({ where: { userId } });
        //retrieve the token of user from the table
           const usertoken = await db.UserDeviceInfo.findOne({
            where: { user_id: Number(userId) },
            attributes: ["device_id"],
        });

        if (!userNotification) {
            console.log(`User notification settings not found for userId: ${userId}`);
            return;
        }

        const notificationReq = {
            body: {
                userId,
                title: "Wallet Updated",
                title_en: "Wallet Updated",
                description_en: "Your wallet has been updated successfully.",
                title_ar: "تم تحديث المحفظة",
                description_ar: "تم تحديث محفظتك بنجاح.",
                body: "Your wallet has been successfully updated.",
                tokens:[usertoken?.device_id]
            }
        };
        const notificationCompWallet = {
            body: {
                userId,
                title: "Wallet Completed",
                title_en: "Wallet Completed",
                description_en: "Your wallet has been completed successfully.",
                title_ar: "المحفظة مكتملة",
                description_ar: "تم اكتمال محفظتك بنجاح.",
                body: "Your wallet has been completed successfully.",
                tokens:[usertoken?.device_id]
            }
        };

        const notifPayload:any = {
            userLang: lang,
            ...notificationReq,
        }
        const compNotifPayload:any = {
            userLang: lang,
            ...notificationCompWallet,
        }
        if (userNotification.rewardProgress === true || userNotification?.goalUpdates) {
            const notifRes:any = await sendNotificationController(notifPayload, res); 
            console.log("notifRes ::::::", notifRes);
                if (merchantId) {
                   const response= await saveMerchantNotification(merchantId, lang, userId);
                    console.log("Merchant notification saved successfully.",response);
                }
        }
        if (userNotification.completedGoals && isWalletCmpleted) {
            const compNotifRes:any = await sendNotificationController(compNotifPayload, res); 
            console.log("compNotifRes ::::::", compNotifRes)
        }
    } catch (error) {
        console.error("Error in sendWalletUpdateNotification:", error);
    }
};


export const saveMerchantNotification=async(merchantId:number,lang:string, userId:number)=>{
    try {
        const merchant=await db.Merchant?.findOne({where:{id:merchantId}})

        if (!merchant) {
        console.log(`Merchant not found for merchantId: ${merchantId}`);
        return;
        }
        
        const user = await db.User?.findOne({ where: { id: userId }, attributes: ["name"] }); 

        if (!user) {
        console.log(`User not found for userId: ${userId}`);
        return;
        }


        await db.Notification.create({
            userId,
            merchantId:merchant.id,
            title_en: lang === 'en' ? "Wallet Updated" : "",
            title_ar: lang === 'ar' ?  "تم تحديث المحفظة" : "",
            description_ar: lang === 'ar' ? `تم تحديث المحفظة بنجاح بواسطة ${user.name}` : "",
            description_en: lang === 'en' ? `Wallet has been updated successfully by ${user.name}` : "",
            message: "Merchant Notification",
            notificationType: "push",
            isRead: false,
            status: 'sent',
            createdAt: new Date()
        });
    } catch (error) {
        console.error("Error in saveMerchantNotification:", error);
    }
}