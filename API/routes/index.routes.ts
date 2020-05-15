import { Router } from 'express';
import AuthenticationController from '../sources/authentication/authentication.controller';

const router = Router();
const Authentication:AuthenticationController = new AuthenticationController();

router.route('/forgot-password')
    .get((req:any, res:any) => Authentication.forgotPassword(req, res));

router.route('/login')
    .get((req:any, res:any) => Authentication.login(req, res));

router.route('/logout')
    .get((req:any, res:any) => Authentication.logout(req, res));

router.route('/register')
    .get((req:any, res:any) => Authentication.register(req, res));

router.route('/validation-session')
    .get((req:any, res:any) => Authentication.validationSession(req, res));

router.route('*')
    .get((req:any, res:any) => res.send('Nadaaa'));
export default router;
