import { Sequelize } from 'sequelize';
import { sequelize } from '../config/database';
import AdminModel from './Admin.model';
import RoleModel from './Role.model';
import TokenModel from './Token.model';
import ErrorLogModel from './ErrorLog.model';
import PasswordResetTokenModel from './PasswordResetToken.model';
import AuditLogModel from './AuditLogs.model';
import WalletModel from './Wallet.model';
import MerchantModel from './Merchant.model';
import ProductModel from './Product.model';
import OtpModel from './Otp.model';
import UserModel from './User.model';
import MerchantRequestModel from './MerchantRequest.model';
import PlanModel from './Plan.model';
import UserRelationModel from './UserRelation.model';
import NotificationModal from './Notification.modal';
import UserPlanModel from './UserPlan.model';
import PaymentModel from './Payment.model';

import UserDeviceInfoModal from './UserDeviceInfo';
import ReferralModal from './Referral.modal';
import PackageModel from './Package.model';
import BusinessInquiryModal from './BusinessInquiry.modal';
import UserNotificationModal from './UserNotifications.model';
import CardDetailsModel from './CardDetails.model';
import ReferralMasterModal from './ReferralMaster.modal';
import ReferralCreditedModal from './ReferralCredited.modal';
import ReferralTransactionsModel from './ReferralTransactions.model';
import settingsModel from './settings.model';
import FaqModel from './Faq.model'
import MerchantTransactionModel from './MerchantTransaction.model';
import NewsLetterSubscriberModel from './NewsLetterSubscriber.model';


// Define types for db models, marking optional models
interface Db {
  Admin: ReturnType<typeof AdminModel>;
  Role: ReturnType<typeof RoleModel>;
  Token: ReturnType<typeof TokenModel>;
  ErrorLogs: ReturnType<typeof ErrorLogModel>;
  PasswordResetToken: ReturnType<typeof PasswordResetTokenModel>;
  AuditLog: ReturnType<typeof AuditLogModel>;
  Wallet: ReturnType<typeof WalletModel>;
  Merchant?: ReturnType<typeof MerchantModel>;
  Plan?: ReturnType<typeof PlanModel>;
  Package?: ReturnType<typeof PackageModel>;
  Product?: ReturnType<typeof ProductModel>;
  Otp: ReturnType<typeof OtpModel>;
  User: ReturnType<typeof UserModel>;
  MerchantRequest: ReturnType<typeof MerchantRequestModel>;
  UserDeviceInfo: ReturnType<typeof UserDeviceInfoModal>;
  UserRelation: ReturnType<typeof UserRelationModel>;
  Notification: ReturnType<typeof NotificationModal>;
  UserPlan: ReturnType<typeof UserPlanModel>;
  Payment: ReturnType<typeof PaymentModel>;
  Referral: ReturnType<typeof ReferralModal>;
  ReferralMaster: ReturnType<typeof ReferralMasterModal>
  ReferralCredited: ReturnType<typeof ReferralCreditedModal>
  ReferralTransaction: ReturnType<typeof ReferralTransactionsModel>
  BusinessInquiry: ReturnType<typeof BusinessInquiryModal>;
  UserNotification: ReturnType<typeof UserNotificationModal>;
  CardDetails: ReturnType<typeof CardDetailsModel>;
  Settings:ReturnType<typeof settingsModel>
  Faq: ReturnType<typeof FaqModel>;
  MerchantTransaction: ReturnType<typeof MerchantTransactionModel>;
  NewsletterSubscriber: ReturnType<typeof NewsLetterSubscriberModel>;
  sequelize: Sequelize;
  Sequelize: typeof Sequelize;
  [key: string]: any;  // This allows dynamic model access, like db[modelName].associate
}

// Initialize the db object, keeping optional models
const db: Db = {
  Admin: AdminModel(sequelize),
  Role: RoleModel(sequelize),
  Token: TokenModel(sequelize),
  ErrorLogs: ErrorLogModel(sequelize),
  PasswordResetToken: PasswordResetTokenModel(sequelize),
  AuditLog: AuditLogModel(sequelize),
  Wallet: WalletModel(sequelize),
  Merchant: MerchantModel(sequelize),
  Plan: PlanModel(sequelize), // It refers to merchant offer
  Package: PackageModel(sequelize),
  Product: ProductModel(sequelize),
  Otp: OtpModel(sequelize),
  User: UserModel(sequelize),
  MerchantRequest: MerchantRequestModel(sequelize),
  UserDeviceInfo: UserDeviceInfoModal(sequelize),
  UserRelation: UserRelationModel(sequelize),
  Notification: NotificationModal(sequelize),
  UserPlan: UserPlanModel(sequelize),
  Payment: PaymentModel(sequelize),
  Referral: ReferralModal(sequelize),
  ReferralMaster: ReferralMasterModal(sequelize),
  ReferralCredited: ReferralCreditedModal(sequelize),
  ReferralTransaction: ReferralTransactionsModel(sequelize),
  BusinessInquiry: BusinessInquiryModal(sequelize),
  UserNotification: UserNotificationModal(sequelize),
  CardDetails: CardDetailsModel(sequelize),
  Settings:settingsModel(sequelize),
  Faq: FaqModel(sequelize),
  MerchantTransaction: MerchantTransactionModel(sequelize),
  NewsletterSubscriber: NewsLetterSubscriberModel(sequelize),
  sequelize,
  Sequelize
};

// Call associations
Object.keys(db).forEach((modelName) => {
  if (db[modelName]?.associate) {
    db[modelName].associate(db);
  }
});

export { db };
