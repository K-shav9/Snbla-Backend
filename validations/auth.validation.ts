const Joi = require("joi");


const signupJoiSchema = {
  body: Joi.object().keys({
    companyName: Joi.string().required(),
    abn: Joi.string().allow(''),
    custom_id: Joi.string().allow(''),
    contactName: Joi.string().required().allow(""),
    position: Joi.string().optional().allow(""),
    email: Joi.string().email().required(),
    mobileNumber: Joi.string().required().allow(""),
    contactNumber: Joi.string().optional().allow(""),
    address: Joi.string().required().allow(""),
    businessCategory: Joi.string().required().allow(""),
    // socialMedia: Joi.string(),
    socialMediaUrl: Joi.object(),
    yearly: Joi.bool().optional(),
    monthly: Joi.bool().optional(),
    otherPlan: Joi.bool().optional(),
    paymentDetails: Joi.object().optional(),
    termsAndConditions: Joi.boolean().required(),
    isSubscription: Joi.boolean().optional(),
    isSNBLA: Joi.boolean().optional(),
    SNBLACode: Joi.string().optional().allow(''),
    paymentId: Joi.string().optional().allow(''),
  }),
};

const updateAdminProfileJoiSchema = {
  body: Joi.object().keys({
    abn: Joi.string().optional().allow(''),
    contactName: Joi.string().optional().allow(''),
    position: Joi.string().optional().allow(''),
    mobileNumber: Joi.string(),
    contactNumber: Joi.string().optional(),
    address: Joi.string().optional().allow(''),
    firstName: Joi.string().optional().allow(''),
    lastName: Joi.string().optional().allow(''),
    profilePhoto: Joi.string().uri().optional(),
    // socialMediaUrl: Joi.object(),
    socialMedia: Joi.object(),
  }),
};

const loginJoiSchema = {
  body: Joi.object().keys({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
    // role: Joi.string().valid('admin', 'superAdmin').required(),
  }),
};

const referrRegisterJoiSchema = {
  body: Joi.object().keys({
    firstName: Joi.string().required().messages({
      'string.empty': 'First Name is required',
      'any.required': 'First Name is required',
    }),
    lastName: Joi.string().required().messages({
      'string.empty': 'Last Name is required',
      'any.required': 'Last Name is required',
    }),
    email: Joi.string().email().required().messages({
      'string.empty': 'Email is required',
      'string.email': 'Invalid email address',
      'any.required': 'Email is required',
    }),
    mobileNumber: Joi.string().required().pattern(/^[0-9]{10,15}$/).messages({
      'string.empty': 'Mobile number is required',
      'string.pattern.base': 'Mobile number must be between 10 and 15 digits',
      'any.required': 'Mobile number is required',
    }),
    // password: Joi.string().required().messages({
    //   // 'string.pattern.base': 'Contact number must be between 10 and 15 digits',
    //   'any.required': 'password is required',
    // }),
    address: Joi.string(),
    senderCode: Joi.string().required().messages({
      'any.required': 'senderCode is required',
    }),
    // referrerCode: Joi.string().allow('').optional()
  }),
};

const getUsersJoiSchema = {
  query: Joi.object().keys({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).default(10),
    sort: Joi.string().valid('username', 'email', 'createdAt', 'updatedAt').default('createdAt'),
    order: Joi.string().valid('asc', 'desc').default('asc'),
    search: Joi.string().optional(),
    role: Joi.string().optional(),
  }),
};
const changePasswordJoiSchema = {
  body: Joi.object().keys({
    oldPassword: Joi.string().required(),
    newPassword: Joi.string().required(),
  }),
};

const customerSignupJoiSchema = {
  body: Joi.object().keys({
    companyName: Joi.string().required(),
    ABN: Joi.string().required(),
    contactName: Joi.string().required(),
    position: Joi.string().required(),
    email: Joi.string().email().required(),
    mobileNumber: Joi.string().required(),
    contactNumber: Joi.string().optional(),
    address: Joi.string().required(),
    businessCategory: Joi.string().required(),
    socialMedia: Joi.string(),
    yearly: Joi.number().optional(),
    monthly: Joi.number().optional(),
    paymentDetails: Joi.string().optional(),
    termsAndConditions: Joi.boolean().required(),
    password: Joi.string().required(),
  }),
};



export {
  signupJoiSchema,
  loginJoiSchema,
  getUsersJoiSchema,
  changePasswordJoiSchema,
  referrRegisterJoiSchema,
  customerSignupJoiSchema,
  updateAdminProfileJoiSchema
}