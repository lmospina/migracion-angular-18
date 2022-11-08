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

    private routes() {
        // this.app.use(IndexRoutes);
        let _this = this;
        let path = 'routes/';
        this.app.use('/authentication', authenticationRoutes);
        this.app.use('/ordenesCompra', ordenesCompraRoutes);
        this.app.use('/ordenesCompra', codificacionProductosRoutes);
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
