import authService from "services/auth.service";
import { catchAsyncError } from "../middleware/catchAsyncError";
import { getTranslation } from "../utils/translationHelper";
import { addSetting, getSettings } from "../services/setting.service";
import { Request, Response } from "express";


const addSettingsController=catchAsyncError(async(req:any,res:Response)=>{
    const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
  const settings=req.body
  for (const setting of settings) {
    const {  label, value } = setting;
    console.log("setting",setting)

    if ( !label || !value) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    await addSetting(lang, label, value);
  }
  return  res.status(200).json({
    success:true,
    message:getTranslation(lang,"general.success")
  })

})

export const getSettingsController = catchAsyncError(async (req: any, res: Response) => {
  const lang: string = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";

  const result = await getSettings();
  
  if (!result.success) {
    return res.status(500).json({ success: false, message: getTranslation(lang, "general.error") });
  }

  return res.status(200).json({ success: true, message: getTranslation(lang, "general.success"), data: result.data });
});

export {addSettingsController}