import { Router } from 'express';
import { sendOtp, verifyOtp } from '../controller/twilioController';

const otpRouter: Router = Router();

// Request OTP
otpRouter.post('/request-otp', sendOtp);

// Verify OTP
otpRouter.post('/verify-otp', verifyOtp);

export default otpRouter;
