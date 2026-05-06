import { Router } from 'express';
import { getDashBoardStats, getUserReferralsId, myProfile, updateProfile } from '../controller/userController';
import { jwtAuthMiddleware } from '../middleware/jwtAuth';
import { upload } from '../middleware/multer';
import { createOrUpdateUserNotification, deleteUserNotification, getUserNotificationByUserId, getUserRankingListId, getUserWaitingListId, updateUserNotification, usereferralRedemptionController, userRedemptionDataController } from '../controller/userNotificationController';

const userRouter: Router = Router();

userRouter
    .get('/my-profile', jwtAuthMiddleware(['all']), myProfile)
    .get('/dashboard-stats', jwtAuthMiddleware(['all']), getDashBoardStats)
    .patch('/update-profile', jwtAuthMiddleware(['admin']), upload.single('profilePhoto'), updateProfile)// Route to add a new notification
    .post("/user-notifications", jwtAuthMiddleware(['user', 'admin']), createOrUpdateUserNotification)
    
    // Route to update a notification by userId
    .put("/notifications/:userId", jwtAuthMiddleware(['user', 'admin']), updateUserNotification)
    
    // Route to delete a notification by userId
    .delete("/notifications/:userId", jwtAuthMiddleware(['user', 'admin']), deleteUserNotification)
    
    // Route to get notifications by userId
    .get("/user-notifications", jwtAuthMiddleware(['user', 'admin']), getUserNotificationByUserId)

    // Route to get user waiting list
    .get("/user-waiting-list", jwtAuthMiddleware(['user', 'admin']), getUserWaitingListId)

    // Route to get user ranking
    .get("/user-ranking", jwtAuthMiddleware(['user', 'admin']), getUserRankingListId)

    // Route to user referral redemption
    .post("/referral-redeemption", jwtAuthMiddleware(['user', 'admin']), usereferralRedemptionController)

    // Route to get user referral redemption
    .get("/referral-redeemption", jwtAuthMiddleware(['user', 'admin']), userRedemptionDataController)

    // Route to get notifications by userId
    .get("/user-referrals", jwtAuthMiddleware(['user', 'admin']), getUserReferralsId);


export default userRouter;
