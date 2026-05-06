import { Router } from 'express';
import { addVoucher, createWallet, deleteWallet, exportWalletData, generateOrderId, getGoalCompletedWallet, getMerchantWalletById, getUserFinancialSummaryController, getUsersWallet, getUserWalletById, getWalletTransactions, initiateUsersWallet, redeemWalletData, updateUserWallet, updateWallet } from '../controller/walletController';
import { jwtAuthMiddleware } from '../middleware/jwtAuth';


const walletRouter: Router = Router();

walletRouter.post('/create', jwtAuthMiddleware(['all']), createWallet); // create user wallet
walletRouter.post('/create-order-id', jwtAuthMiddleware(['all']), generateOrderId); // get the new order id
walletRouter.post('/redeem-wallet', jwtAuthMiddleware(['user']), redeemWalletData); // redeem wallet from plugins
walletRouter.patch('/update', jwtAuthMiddleware(['all']), updateWallet); // update wallet ( Not in use now )
walletRouter.patch('/update-wallet', jwtAuthMiddleware(['all']), updateUserWallet); // update user wallet
walletRouter.delete('/delete', jwtAuthMiddleware(['all']), deleteWallet);
walletRouter.get('/get-user-wallet/:id', jwtAuthMiddleware(['all']), getUserWalletById); // get user wallet by id
walletRouter.get('/get-merchant-wallet/:id', jwtAuthMiddleware(['all']), getMerchantWalletById); // not in use now
walletRouter.get('/get-all', jwtAuthMiddleware(['all']), getUsersWallet); // get all the wallet listing based on user and merchants 
walletRouter.get('/export-wallet', jwtAuthMiddleware(['all']), exportWalletData); // get all the wallet listing based on user and merchants 
walletRouter.get('/get-wallet-transactions', jwtAuthMiddleware(['all']), getWalletTransactions); // get wallet transactions
walletRouter.get('/get-completed-goal', jwtAuthMiddleware(['all']), getGoalCompletedWallet); // completed goals
walletRouter.get('/users-stat-data', jwtAuthMiddleware(['all']), getUserFinancialSummaryController); // users dashboard data
walletRouter.post('/initiate-wallet', jwtAuthMiddleware(['all']), initiateUsersWallet);
walletRouter.post('/add-voucher',jwtAuthMiddleware(['all']),addVoucher)

export default walletRouter;
