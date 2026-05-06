import passport from "passport";
import jwt from "jsonwebtoken";
import { catchAsyncError } from "./catchAsyncError";
import AppError from "../utils/errorHandler";
import constant from "../constant";
import { handleExpiredToken, verifyTokenInDb } from "../services/token.service";
import { db } from "../config/database";
import { Op } from "sequelize";

export const verifyJwtToken = async (req:any, res:any, next:any) => {
  try {
    const token = req.headers.authorization?.split(" ")[1]; // Extract token from Authorization header
    const decoded:any = jwt.decode(token, { complete: true });

    const requestDB = decoded?.payload?.roleId === 1 ? db.Admin : db.User
    const requestDBAlias = decoded?.payload?.roleId === 1 ? 'admin' : 'user'
    // Find the token in PasswordResetToken table and check expiration and usage
    const resetTokenEntry: any = await db.PasswordResetToken.findOne({
      where: { token, used: false, expiresAt: { [Op.gt]: new Date() } },
      include: { model: requestDB, as: requestDBAlias },
    });
    
    const userData = resetTokenEntry && (resetTokenEntry.admin || resetTokenEntry.user);
    
    // Explicitly check if the token is invalid or expired
    if (!userData) {
      return next(new AppError("Invalid or expired token", constant.msgCode.unAuthorizedUser));
    }

    // Attach admin data to req.user if token is valid
    req.user = { userData, resetTokenEntry };
    next();
  } catch (err) {
    // Log the error for debugging purposes
    console.error(err);
    // Handle any unexpected errors here
    next(new AppError("Unauthorized access", constant.msgCode.unAuthorizedUser));
  }
};


export const generateToken = (payload: any, expiresIn: any) => {
  const secretKey = process.env.JWT_SECRET_KEY || 'default_secret_key';
  return jwt.sign(payload, secretKey, { expiresIn });
};

export const jwtAuthMiddleware = (allowedRoles: any) => catchAsyncError((req: any, res: any, next: any) => {
  passport.authenticate("jwt", { session: false }, async (err: any, user: any, info: any) => {
    if (err || info) {
      if (info?.name === "TokenExpiredError") {
        await handleExpiredToken(req.headers.authorization);
        return next(new AppError("Token has expired. Please log in again.", constant.msgCode.unAuthorizedUser));
      }
      return next(err || new AppError("Invalid token", 403));
    }
    if (!(await verifyTokenInDb(req.headers.authorization)) || !user) {
      return res.status(401).json({
        status: constant.msgType.failedStatus,
        code: constant.msgCode.unAuthorizedUser,
        message: constant.msg.invalidToken,
      });
    }
     // Allow all roles if "all" is specified
     if (allowedRoles.includes("all") || allowedRoles.includes(user.role)) {
      req.user = user;
      return next();
    }

    next(new AppError(`Access denied. ${allowedRoles} privileges required.`, constant.msgCode.forbidden));
  })(req, res, next);
});


