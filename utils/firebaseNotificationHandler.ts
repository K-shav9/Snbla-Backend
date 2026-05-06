import firebaseAdmin from "../firebase/firebase";
import { getTranslation } from "./translationHelper";


export const firebaseNotificationHandler = async ({ tokens, title_en,title_ar ,description_en, description_ar,userLang, notificationType,image, req }: 
{ tokens: string[]; title_en: string; title_ar: string;description_en: string; description_ar,userLang:string; image?: string; req?: any,notificationType:any }) => {
    const lang = userLang ? userLang : req?.headers["accept-language"] || req?.headers["Accept-Language"] || "en"; 

    console.log("tokens!!!!",tokens)
    try {
        if (!tokens || tokens.length === 0) {
            return { success: false, message: getTranslation(lang, "notification.no_token") };
        }

        const selectTitle=lang==="ar"?title_ar:title_en;
        const selectedDescription=lang==="ar"?description_ar:description_en;

        const message = {
            notification: { title:selectTitle,body: selectedDescription,},
            tokens,
        };

        // Send notification
        const response = await firebaseAdmin.messaging().sendEachForMulticast(message);
        console.log("response from firebase",response)
        console.log("tokens.lenght",tokens.length)

        return {
            success: response.failureCount < tokens.length, // At least one success is enough
            message:
                response.failureCount === 0
                    ? getTranslation(lang, "notification.success")
                    : getTranslation(lang, "notification.partial_success"),
            failureCount: response.failureCount,
            errorDetails: response.responses
                .map((r, i) => (r.success ? null : { token: tokens[i], error: r.error?.message }))
                .filter(Boolean),
            ...response,
        };
    } catch (error: any) {
        console.error("Error sending notification:", error);
        return { success: false, message: getTranslation(lang, "notification.failed"), error: error.message };
    }
};
