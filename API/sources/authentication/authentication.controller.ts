import {Request, Response, NextFunction} from 'express';
import AuthenticationHelper from './authentication.helpers';
import Error from '../../global_helpers/error/error.helpers';

export default class AuthenticationController {
    AuthenticationHelper: any;
    Error: any;

    constructor () {
        this.AuthenticationHelper = new AuthenticationHelper();
        this.Error = new Error();
    }

    forgotPassword(req:Request, res:Response) {}

    async login(req:Request, res:Response) {
        const md5:any = require('md5');
        const obj = {
            userName : 'mauricio.barrios',
            password : md5('duana2020.system')
        };

        try {
            const usuario = await this.AuthenticationHelper.verifyUser(obj);
            const tokens = await this.AuthenticationHelper.generarToken('');

            console.log('response2: ', usuario, '\n');
            console.log('tokens: ', tokens);
            const response = {
                hash: usuario,
                token: tokens
            };

            res.json({ message: 'Test', obj: response });
        } catch (err) {
            err = this.Error.format(err);
            console.log('\nError is: ', err);
            res.json(err);
        }
    }

    logout(req:Request, res:Response) {}

    register(req:Request, res:Response) {}

    validationSession(req:Request, res:Response) {}
}