import { Router } from 'express';
import { registerUser, loginUser, loginWithOtp, logoutUser, logoutAllDevices, changePassword, deleteUser, forgotPassword, myProfile, createUser, updateProfile, resetPassword, loginAdmin, } from '../controller/authController';
import { jwtAuthMiddleware, verifyJwtToken } from '../middleware/jwtAuth';
import { requestTwOtp, resendMobileOtp, sendOtp, verifyOtp, verifyTwOtp } from '../controller/twilioController';
import { upload } from '../middleware/multer';

const authRouter: Router = Router();

authRouter
    .post('/register', registerUser) // register Admin with email password
    .post('/signup-merchant', createUser) // create user with email and number without password
    .post('/login', loginUser) // Login with email password for all merchant
    .post('/admin-login', loginAdmin) // Login with email password for all admin
    // .post('/login-merchant', loginMerchant) // Login with email password merchant and user
    .post('/login-user', loginWithOtp) // Login with number and otp for web user
    .post('/logout', jwtAuthMiddleware(['all']), logoutUser)
    .post('/logout-all-devices', jwtAuthMiddleware(['all']), logoutAllDevices)
    .patch('/change-password', jwtAuthMiddleware(['all']), changePassword) // change password when login from app
    .patch('/reset-password', verifyJwtToken, resetPassword) // reset password from the email link form
    .get('/my-profile',  jwtAuthMiddleware(['all']), myProfile)
    .patch('/profile', upload.single("profilePhoto"), jwtAuthMiddleware(['all']), updateProfile)
    .delete('/delete-user', jwtAuthMiddleware(['all']), deleteUser) // delete user based on access token
    .post('/forgot-password', forgotPassword) // send reset password link 
    .post('/request-otp', sendOtp)
    .post('/resend-otp', resendMobileOtp) // resend otp for both web and mobile
    .post('/register-user', verifyOtp) // register user with mobile and otp ( For Mobile User)
    .post('/request-tw-otp', requestTwOtp)
    .post('/verify-tw-otp', verifyTwOtp)


export default authRouter;
