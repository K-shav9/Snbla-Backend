import { Router } from 'express';
import { registerRole } from '../controller/roleController';

const roleRouter: Router = Router();

roleRouter.post('/register', registerRole);

export default roleRouter;
