import { jwtAuthMiddleware } from '../middleware/jwtAuth';
import { Router } from 'express';
import { deleteUser, updateProfile, updateUserProfile } from '../controller/authController';
import { getAdminUsers, getUsers } from '../controller/userController';
import { createMerchantController, getDashBoardActiveUsers, getDashBoardStats, getMerchantPaymentController, manageMerchantAdminPaymentController, manageMerchantPaymentController, requestMerchantController, updateMerchantController, updateMerchantKeyController, validateMerchantKeyController } from '../controller/adminController';
import { upload } from '../middleware/multer';

const adminRouter: Router = Router();

// adminRouter.post('/add-user', jwtAuthMiddleware(['admin']), addUserMerchant); // not in use
adminRouter.patch('/update-user/:id', jwtAuthMiddleware(['admin']), updateUserProfile); // updating user details from admin 
adminRouter.delete('/delete/:id', jwtAuthMiddleware(['all']), deleteUser);
adminRouter.get('/get-all-users', getUsers);
adminRouter.get('/get-user/:id', getUsers);
adminRouter.get('/get-admin-user', getAdminUsers);
adminRouter.get('/dashboard-stats', jwtAuthMiddleware(['admin', 'merchant']), getDashBoardStats);
adminRouter.post('/merchant-payment', jwtAuthMiddleware(['merchant', 'admin']), manageMerchantPaymentController); // merchant payment track / update
adminRouter.patch('/merchant-payment', jwtAuthMiddleware(['admin']), manageMerchantAdminPaymentController); // merchant payment track / update
adminRouter.get('/merchant-payment', jwtAuthMiddleware(['admin', 'merchant']), getMerchantPaymentController); // get merchant payment
adminRouter.get('/get-active-users', getDashBoardActiveUsers);
adminRouter.post('/request-merchant', requestMerchantController); // request merchant from landing page
adminRouter.post('/create-merchant', upload.fields([
    { name: 'logo', maxCount: 1 },
    { name: 'bankCertificate', maxCount: 1 },
    { name: 'crCertificate', maxCount: 1 },
    { name: 'delegationLetter', maxCount: 1 },
    { name: 'vatCertificate', maxCount: 1 }
  ]), jwtAuthMiddleware(['admin']), createMerchantController);
  
  adminRouter.patch('/activate-merchant/:id', upload.fields([
    { name: 'logo', maxCount: 1 },
    { name: 'bankCertificate', maxCount: 1 },
    { name: 'crCertificate', maxCount: 1 },
    { name: 'delegationLetter', maxCount: 1 },
    { name: 'vatCertificate', maxCount: 1 }
  ]), jwtAuthMiddleware(['admin', 'merchant']), updateMerchantController);
adminRouter.patch('/update-merchant-key', jwtAuthMiddleware(['merchant']), updateMerchantKeyController); // generate merchantKey and secretKey
adminRouter.patch('/validate-keys', validateMerchantKeyController); // validate merchantKey and secretKey

export default adminRouter;
