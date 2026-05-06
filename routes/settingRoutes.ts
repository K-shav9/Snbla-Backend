import { addSettingsController, getSettingsController } from '../controller/settingController';
import { Router } from 'express';
const settingRouter: Router = Router();

settingRouter
      .post('/add-settings',addSettingsController)
      .get('/get-settings',getSettingsController)

export default settingRouter;
