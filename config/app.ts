import express, { Application } from 'express';
import morgan from 'morgan';
import cors from 'cors';
import Redis from './redis';
import {networkInterfaces} from 'os';
import fs from 'fs';
import Hosts from '../lib/Hosts';
import Global from '../global_helpers/global.helpers';
//import {ErrorHandler} from '../global_helpers/middlewares/errorHandler';
//import asyncHandler  from '../global_helpers/middlewares/errorHandler';

import { createRequire } from "module";
const require = createRequire(import.meta.url);

// Routes
import authenticationRoutes from '../routes/authentication.routes';
import ordenesCompraRoutes from '../routes/ordenesCompra.routes';
import codificacionProductosRoutes from '../routes/codificacionProductos.routes';
import pedidosCliente from '../routes/pedidosCliente.routes';
import parametrizacionProductos from '../routes/parametrizacionProductos.routes';
import actasTecnicasRoutes from '../routes/actasTecnicas.routes';

//controller
import AuthenticationController from '../sources/authentication/authentication.controller';
const Authentication: AuthenticationController = new AuthenticationController();

//import PostRoutes from '../routes/post.routes'

export class App {
    app: Application;
    redis_client:any; //por ahora acá no se está usando
    Global: any;
    constructor(
        private port?: number | string
    ) {
        this.app = express();
        this.settings();
        this.middlewares();
        this.setAuthentication();
        this.routes();

        this.Global = new Global();
        //estructura lib/Hosts
        //const Hosts = ['localhost', /*Host local a permitir*//];
        //export default Hosts;
        this.redis_client = new Redis().redis_client;
        //console.log("el puerto deeel set: ",this.app);
    }

    private settings() {
        this.app.set('port', this.port || process.env['PORT'] || 3000);
        process.on('unhandledRejection', (reason:any, promise:any) => {
            console.log('unhandledRejection -----------------------------------------', reason);
            console.log('unhandledRejection -----------------------------------------', promise);
            this.Global.registrarLog(reason, {},'general', 'e');
        });
        process.on('uncaughtException', (reason:any, promise:any) => {
            console.log('uncaughtException -----------------------------------------', reason);
            console.log('uncaughtException -----------------------------------------', promise);
            this.Global.registrarLog(reason, {},'general', 'e');
        });

    }

    private middlewares() {
        let port = '4200';
        this.app.use(morgan('dev'));
        this.app.use(express.json());
        console.log('Hosts *********',Hosts, Hosts.map(host => { return 'http://' + host + ':' + port;}));
        this.app.use(cors({
            origin: Hosts.map(host => { return 'http://' + host + ':' + port;}),
            credentials: true,
            exposedHeaders: ['Content-Length', 'X-Foo', 'X-Bar']
        }));
    }

    private setAuthentication(){
        console.log(">>>>>>>>>>>>>>>>>>>>        se asigna las validaciones al API        <<<<<<<<<<<<<<<<<<<<");
        this.app.use(setvalidarUsuario);
    }

    private routes() {
        // this.app.use(IndexRoutes);
        let _this = this;
        let path = 'routes/';
        let _path = '/apiRoutes';
        this.app.use('/authentication', authenticationRoutes);
        this.app.use(_path+'/ListarOrdenes', ordenesCompraRoutes);
        this.app.use(_path+'/ordenesCompra/', codificacionProductosRoutes);
        this.app.use(_path+'/ListarPedidosClientes', pedidosCliente);
        this.app.use(_path+'/ParametrizacionProductosClientes', parametrizacionProductos);
        this.app.use(_path+'/ListarActas', actasTecnicasRoutes);
        // fs.readdirSync(path).forEach(function(file) {
        //     let filename = file.replace('.ts','')
        //     let name = file.replace('.routes.ts','')
        //     let tmp = require('../' + path + filename);
        //     _this.app.use('/' + (name == 'index' ? '' :  name.toLowerCase()), tmp);
        // });
    }

    async listen(): Promise<void> {
        await this.app.listen(this.app.get('port'));
        console.log('Server on port', this.app.get('port'));
    }

}

var setvalidarUsuario = async function(req, res, next) {
    var url = req.originalUrl;
    var base = "";
    base = url.split("/");

    if (base[1] == "apiRoutes") {
        console.log("------------------- entramos en la validacion de setvalidarUsuario  -------------------");
        // await Authentication.validarSesion(req, res, next);
        // await console.log("salimos de la valicacion *************************");
        next();
    }
    else if (base[1] == "authentication") {
        next();
    }
    else{
        res.status(400).send( { error:true, payload: 'Token Inválido' } );
        // next();
    }
}
