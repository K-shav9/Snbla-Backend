import express from 'express';
import { applePayExtractPaymentDeatils, applePayPaymentDeatils, validateApplePay } from '../controller/applePayController';

const applePayRouter = express.Router();

applePayRouter.post('/validate', validateApplePay);
applePayRouter.post('/payment-details', applePayPaymentDeatils);
applePayRouter.post('/extract-payment-details', applePayExtractPaymentDeatils);

export default applePayRouter;
