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

    forgotPassword(req:Request, res:Response) {
        console.log("si entra en forgot password")
    }

    async login(req:Request, res:Response) {

        /*información demo ------ 
        {
            userName : 'mauricio.barrios',
            password : md5('123456')
        };*/

        const md5:any = require('md5');
        req.body.password = md5(req.body.password);
        let obj = req.body;

        try {
            const usuario = await this.AuthenticationHelper.verifyUser(obj);
            const token = await this.AuthenticationHelper.generarToken(usuario);

            console.log('response2: ', usuario, '\n');
            console.log('tokens: ', token);
            const response = {
                usuario: usuario,
                token
            };

            res.header('auth-token', token);
            res.json(response);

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