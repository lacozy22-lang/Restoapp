// auth.routes.ts
import { Router } from 'express';
import { login, me, changePassword } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';
const authRouter = Router();
authRouter.post('/login', login);
authRouter.get('/me', authenticate, me);
authRouter.put('/change-password', authenticate, changePassword);
export default authRouter;
