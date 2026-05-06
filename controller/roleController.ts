import { catchAsyncError } from "../middleware/catchAsyncError";
import dbServices from "../services/db.services";
import { db } from "../config/database";
import constant from "../constant";
import { Request, Response } from "express";

const registerRole = catchAsyncError(async (req: Request, res: Response) => {
  const role = await dbServices.createDocument(db?.Role, req.body);
  res.status(constant.msgCode.successCode).json({
    success: constant.msgType.successStatus,
    message: constant.msg.roleAdd,
    data: role,
  });
});


export {
  registerRole
};
