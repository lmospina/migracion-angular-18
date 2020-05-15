import {Request, Response, NextFunction} from 'express';
import AuthenticationHelper from './authentication.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';

export default class AuthenticationController {
    AuthenticationHelper: any;
    Error: any;
    Global: any;

    constructor () {
        this.AuthenticationHelper = new AuthenticationHelper();
        this.Error = new Error();
        this.Global = new Global();
    }

    async forgotPassword(req:Request, res:Response) {
        console.log('In the method "forgotPassword"');
        const obj = {
            name: 'Reporte',
            html: `<h2>This test have of result of variable test.<br>{{:test}}</h2>`,
            data: { test: 'Test27' }
        };
        const respuesta = await this.Global.generatePdf(obj);
        console.log('respuesta: ', respuesta);
        res.set('Content-Type', 'text/html');
        res.write('<h3>Esto es una prueba!!</h3>');
        res.end();
        // res.send(respuesta);
    }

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