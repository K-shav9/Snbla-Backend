import { getTranslation } from "../utils/translationHelper";
import { db } from "../config/database";

export const addSetting = async (lang:string,label:string, value:any) => {
  try {
    const existingSetting=await db.Settings.findOne({where:{label}})
    if(existingSetting){
      existingSetting.value=value;
      await existingSetting.save();

          return{
      success:true,
      message:getTranslation(lang,"settings.update"),
      data:existingSetting
    }
    }
    else{
        const setting = await db.Settings.create(
      {  label, value }, );

       return {
      success: true,
      message: getTranslation(lang,"settings.success") ,
      data: setting,
    };

    }
  } catch (error) {
    console.error("Error updating setting:", error);
    return { success: false, message: "general.failure" };
  }
};


 export const getSettings = async () => {
  try {
    const settings = await db.Settings.findAll();
    return { success: true, data: settings };
  } catch (error) {
    console.error("Error fetching settings:", error);
    return { success: false, message: "general.failure" };
  }
};


