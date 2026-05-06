import { getTranslation } from '../utils/translationHelper';
import constant from '../constant';
import { catchAsyncError } from '../middleware/catchAsyncError';
import userService from '../services/user.service';
import authService from '../services/auth.service';
import { db } from '../models';
import { getDashboardStatsData } from '../services/dashboard.service';
import { getSignedUrl } from '../utils/s3Upload';


export const myProfile = catchAsyncError(async (req: any, res: any) => {
  const user = req.user;

  const merchant:any = user?.roleId=== 2 ? await db?.Merchant?.findOne({where: {
    userId: user?.id
  }}) : {}

  // get the users notifications settings
  const userNotifications:any = user?.roleId=== 3 ? await db?.UserNotification?.findOne({where: {
    userId: user?.id
  }}) : {}


  const signedImg = user?.profilePhoto ? await getSignedUrl(user.profilePhoto) : ""
  const userResp:any =  {
    ...user, 
    merchant:{ 
      ...merchant?.dataValues,
      brandLogo: merchant?.dataValues?.brandLogo ? await getSignedUrl(merchant?.dataValues?.brandLogo) : ""
    }
  }
  userResp.profilePhoto = userResp.profilePhoto ? signedImg : null
  userResp.notifications = userNotifications?.dataValues;

  // Send the response
  res.status(constant.msgCode.successCode).json({
    success: constant.msgType.successStatus,
    message: constant.msg.profileFetch,
    data: userResp
  });
});

export const addUserMerchant = catchAsyncError(async (req: any, res: any) => {
    const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
    const user = await authService.createUser(lang, req.body);
    return res.status(201).json({
      success: true,
      message: getTranslation(lang, "user.created"),
      data: { user },
    });
});

export const updateProfile = catchAsyncError(async (req: any, res: any) => {
  const userId = req?.user?.id;
  const updates = req.body;
  const profilePhoto = req.file;

  const updatedUser = await userService.updateProfileService(userId, updates, profilePhoto);

  res.status(constant.msgCode.successCode).json({
    success: constant.msgType.successStatus,
    message: constant.msg.profileUpdate,
    user: updatedUser,
  });
});

export const deleteUser = catchAsyncError(async (req: any, res: any) => {
  const userId = req?.user?.id;
  const updates = req.body;
  const profilePhoto = req.file;

  const updatedUser = await userService.deleteProfileService(userId);

  res.status(constant.msgCode.successCode).json({
    success: constant.msgType.successStatus,
    message: constant.msg.userDeletedSuccess,
    user: updatedUser,
  });
});

// ********** get user and merchant ************
export const getUsers = catchAsyncError(async (req: any, res: any) => {
  const { data, pagination } = await userService?.getUsersService(req?.query);
  const signedUrl = async(key:any)=> {
    return await getSignedUrl(key)
  }

  // Modify users to include S3 signed URLs for brandLogo and profilePhoto
  const updatedData = await Promise.all(data.map(async (user: any) => {
    if (user?.dataValues?.merchant?.dataValues) {
      user = {
        ...user?.dataValues,
        merchant: {
          ...user.merchant?.dataValues, // spread existing merchant data
          brandLogo: user?.merchant?.brandLogo ? await signedUrl(user?.merchant?.brandLogo) : user?.merchant?.brandLogo, // update brandLogo with signed URL
          bankCertificate: user?.merchant?.bankCertificate ? await signedUrl(user?.merchant?.bankCertificate) : user?.merchant?.bankCertificate, // update bankCertificate with signed URL
          crCertificate: user?.merchant?.crCertificate ? await signedUrl(user?.merchant?.crCertificate) : user?.merchant?.crCertificate, // update crCertificate with signed URL
          delegationLetter: user?.merchant?.delegationLetter ? await signedUrl(user?.merchant?.delegationLetter) : user?.merchant?.delegationLetter, // update delegationLetter with signed URL
          vatCertificate: user?.merchant?.vatCertificate ? await signedUrl(user?.merchant?.vatCertificate) : user?.merchant?.vatCertificate, // update vatCertificate with signed URL
          plan: {
            ...user.merchant?.dataValues?.plan?.dataValues,
            promoPicture: user?.merchant?.dataValues?.plan?.promoPicture ? await getSignedUrl(user.merchant?.dataValues?.plan?.promoPicture) : null,
            demoVideo: user?.merchant?.dataValues?.plan?.demoVideo ? await getSignedUrl(user.merchant?.dataValues?.plan?.demoVideo) : null,
            thumbNailImage: user?.merchant?.dataValues?.plan?.thumbNailImage ? await getSignedUrl(user.merchant?.dataValues?.plan?.thumbNailImage) : null
          }
        }
      };
    }
  
    if (user.profilePhoto) {
      user.profilePhoto = await signedUrl(user.profilePhoto)
    }
  
    return user;
  }));

  return res.status(200).json({
    success: constant.msgType.successStatus,
    message: constant.msg.userGetAll,
    pagination,
    data: updatedData,
  });
});

// ********** get user and merchant ************
export const getAdminUsers = catchAsyncError(async (req: any, res: any) => {
  const { data, pagination } = await userService?.getAdminUsersService(req?.query);
  const signedUrl = async(key:any)=> {
    return await getSignedUrl(key)
  }

  // Modify users to include S3 signed URLs for brandLogo and profilePhoto
  const updatedData = await Promise.all(data.map(async (user: any) => {
    if (user?.dataValues?.merchant?.dataValues?.brandLogo) {
      user = {
        ...user?.dataValues,
        merchant: {
          ...user.merchant?.dataValues, // spread existing merchant data
          brandLogo: await signedUrl(user.merchant.brandLogo), // update brandLogo with signed URL
          bankCertificate: user?.merchant?.bankCertificate ? await signedUrl(user?.merchant?.bankCertificate) : user?.merchant?.bankCertificate, // update bankCertificate with signed URL
          crCertificate: user?.merchant?.crCertificate ? await signedUrl(user?.merchant?.crCertificate) : user?.merchant?.crCertificate, // update crCertificate with signed URL
          delegationLetter: user?.merchant?.delegationLetter ? await signedUrl(user?.merchant?.delegationLetter) : user?.merchant?.delegationLetter, // update delegationLetter with signed URL
          vatCertificate: user?.merchant?.vatCertificate ? await signedUrl(user?.merchant?.vatCertificate) : user?.merchant?.vatCertificate, // update vatCertificate with signed URL
        }
      };
    }
  
    if (user.profilePhoto) {
      user.profilePhoto = await signedUrl(user.profilePhoto)
    }
  
    return user;
  }));

  return res.status(200).json({
    success: constant.msgType.successStatus,
    message: constant.msg.userGetAll,
    pagination,
    data: updatedData,
  });
});

export const getUserById = catchAsyncError(async (req: any, res: any) => {
  const { data, pagination } = await userService?.getUsersService(req?.query);
  console.log("data ::::b::::", data)
  // Modify users to include S3 signed URLs for brandLogo and profilePhoto
  // const updatedData = data.map((user: any) => {
  //   if (user?.merchant?.brandLogo) {
  //     user = {
  //       ...user,
  //       merchant: {
  //         ...user.merchant, // spread existing merchant data
  //         brandLogo: getSignedUrl(user.merchant.brandLogo) // update brandLogo with signed URL
  //       }
  //     };
  //   }
  //   if (user.profilePhoto) {
  //     user.profilePhotoUrl = getSignedUrl(user.profilePhoto);
  //   }
  //   return user;
  // });
  // console.log("data ::::::::", updatedData)
  return res.status(200).json({
    success: constant.msgType.successStatus,
    message: constant.msg.userGetAll,
    pagination,
    data,
  });
});

//  **** get admin dashboard stats **************** //
export const getDashBoardStats = catchAsyncError(async (req: any, res: any) => {
  let userData = req?.user;
  if(userData?.roleId ===2) {
    const dashboardData = await getDashboardStatsData(userData);
    return res.status(200).json({
      message: constant.msg.userGetAll,
      ...dashboardData,
    });
  } return res.status(200).json({
    success: constant.msgType.failedStatus,
    message: constant.msg.accessDeniedAdmin,
    data: {},
  });
});

// Get Notification by User ID
export const getUserReferralsId = catchAsyncError(async (req: any, res: any) => {
    const user: any = req?.user;
    if (!user?.id) {
        return res.status(400).json({ success: false, message: 'User ID is missing' });
    }

    let lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    if (lang === 'en-US,en;q=0.9,pa;q=0.8') {
        lang = 'en';
    }
    const userDetails = await userService.getReferralDashboardData(lang, user?.id);

    return res.status(200).json({
        success: userDetails.success,
        message: userDetails.message,
        data: userDetails.data,
    });
});