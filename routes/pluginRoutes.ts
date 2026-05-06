import { Router } from 'express';
import { loginRegisterController } from '../controller/pluginController';

const pluginRouter: Router = Router();

pluginRouter
    .post('/register-login', loginRegisterController); // register user with mobile and otp ( For Plugins)
    

export default pluginRouter;
