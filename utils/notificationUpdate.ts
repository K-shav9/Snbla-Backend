import {db} from '../models/index';


export const updateNotificationStatusInternal = async (notifications: any[]) => {
    try {
        for (const notification of notifications) {
            await db?.Notification.update(
                { status: notification.success ? "sent" : "failed" },
                { where: { id: notification.id } }
            );
        }
    } catch (error) {
        console.error("Error updating notification statuses:", error);
    }
};