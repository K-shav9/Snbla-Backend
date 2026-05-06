import { jwtAuthMiddleware } from '../middleware/jwtAuth';
import { capturePaymentWithBodyData, createPayment, exportTransactionData, getPaymentById, getPaymentByIdController, getPaymentController, getPaymentStatus, initiateMobilePayment, initiatePayment, payWithPayment, updatePayment } from '../controller/paymentController';
import { Router } from 'express';

const paymentRouter: Router = Router();

paymentRouter.post('/initiate-payment', jwtAuthMiddleware(['all']), initiatePayment); // not in use now
paymentRouter.post('/pay-with-card', jwtAuthMiddleware(['all']), payWithPayment); // capturing payment from edfa pay
paymentRouter.post('/capture-redirect-payment', jwtAuthMiddleware(['all']), capturePaymentWithBodyData); // capturing payemnt with dynamic url and body 
paymentRouter.post('/payment-status', jwtAuthMiddleware(['all']), getPaymentStatus); // get the payment status based on payload
paymentRouter.post('/initiate-mobile-payment', jwtAuthMiddleware(['all']), initiateMobilePayment); // not is use now
paymentRouter.get('/payment-list', jwtAuthMiddleware(['all']), getPaymentController); // getting all the payments
paymentRouter.get('/payment/:id', jwtAuthMiddleware(['all']), getPaymentByIdController); // getting all the payments
paymentRouter.post('/create-payment', jwtAuthMiddleware(['all']), createPayment); // not is use now
paymentRouter.get('/verify-payment/:id', jwtAuthMiddleware(['all']), getPaymentById); // not is use now
paymentRouter.post('/receive-payment', jwtAuthMiddleware(['all']), updatePayment); // in use for mobile to update or create  the captured payments
paymentRouter.get("/export-payment", jwtAuthMiddleware(["all"]), exportTransactionData) // export the payment data;

export default paymentRouter;