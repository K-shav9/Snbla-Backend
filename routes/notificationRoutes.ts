import { Router } from 'express';
import { loginRegisterController } from '../controller/pluginController';
import { addNotification, getNotificationById, getNotifications, sendNotificationController } from '../controller/fcmController';
import { jwtAuthMiddleware } from '../middleware/jwtAuth';
import { adminNotification } from '../controller/userNotificationController';
import {upload} from '../middleware/multer';

const notificationRouter: Router = Router();

notificationRouter
    .post('/add-notification', jwtAuthMiddleware(['all']), addNotification)
    .patch('/update-notification', loginRegisterController)
    .get('/fcm-get-notification', jwtAuthMiddleware(['all']), getNotificationById)
    .get('/notification-list',jwtAuthMiddleware(['all']),getNotifications)
    .post('/send-notification', jwtAuthMiddleware(['all']),sendNotificationController)
    .post('/admin-notification',jwtAuthMiddleware(['admin']),upload.single('image_url'),adminNotification)


    // For testing add notification
    // .post('/add-notifications', addNotification)


export default notificationRouter;
