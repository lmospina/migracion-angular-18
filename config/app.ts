import express, { Application } from 'express';
import morgan from 'morgan';
import cors from 'cors';
import Redis from './redis';

// Routes
import authenticationRoutes from '../routes/index.routes';
import ordenesCompraRoutes from '../routes/ordenesCompra.routes';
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
            origin: ['http://localhost:4200'],
            credentials: true,
            exposedHeaders: ['Content-Length', 'X-Foo', 'X-Bar']
        }));
    }

    private routes() {
        // this.app.use(IndexRoutes);
        this.app.use(express.static(process.cwd()+"/dist/dusoftNuevo/"));
        this.app.use('/authentication', authenticationRoutes);
        this.app.use('/ordenesCompra', ordenesCompraRoutes);
    }

    async listen(): Promise<void> {
        await this.app.listen(this.app.get('port'));
        console.log('Server on port', this.app.get('port'));
    }

}