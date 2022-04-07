import express, { Application } from 'express';
import morgan from 'morgan';
import cors from 'cors';
import Redis from './redis';
import {networkInterfaces} from 'os';
import fs from 'fs';

// Routes
//import authenticationRoutes from '../routes/index.routes';

//import PostRoutes from '../routes/post.routes'

export class App {
    app: Application;
    redis_client:any; //por ahora acá no se está usando

    constructor(
        private port?: number | string
    ) {
        this.app = express();
        this.settings();
        this.middlewares();
        this.routes();
        //console.log("el puerto deeel set: ",this.app);
        this.redis_client = new Redis().redis_client;
    }

    private settings() {
        this.app.set('port', this.port || process.env.PORT || 3000);
    }

    private middlewares() {
        this.app.use(morgan('dev'));
        this.app.use(express.json());
        this.app.use(cors({
            origin: ['http://localhost:4200', 'http://' + this.getIp() + ':4200'],
            credentials: true,
            exposedHeaders: ['Content-Length', 'X-Foo', 'X-Bar']
        }));
    }

    private routes() {
        // this.app.use(IndexRoutes);
        this.app.use(express.static(process.cwd()+"/dist/dusoftNuevo/"));
        let _this = this;
        let path = 'routes/';
        fs.readdirSync(path).forEach(function(file) {
            let filename = file.replace('.ts','')
            let name = file.replace('.routes.ts','')
            let tmp = require('../' + path + filename);
            _this.app.use('/' + (name == 'index' ? '' :  name.toLowerCase()), tmp);
        });
    }

    async listen(): Promise<void> {
        await this.app.listen(this.app.get('port'));
        console.log('Server on port', this.app.get('port'));
    }

    //temporal
    private getIp() {
        const nets = networkInterfaces();
        const results = Object.create(null); // Or just '{}', an empty object

        for (const name of Object.keys(nets)) {
            for (const net of nets[name]) {
                // Skip over non-IPv4 and internal (i.e. 127.0.0.1) addresses
                if (net.family === 'IPv4' && !net.internal) {
                    if (!results[name]) {
                        results[name] = [];
                    }
                    results[name].push(net.address);
                }
            }
        }
        return nets.eth0[0].address;
    }

}