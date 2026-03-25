import express, { Application } from 'express';
import morgan from 'morgan';
import cors from 'cors';
import Redis from './redis';
import {networkInterfaces} from 'os';
import fs from 'fs';
import Hosts from '../lib/Hosts';
import { requestContext } from '../lib/context';
import Settings from '../lib/Settings';
import Global from '../global_helpers/global.helpers';
import { glob } from '../global_helpers/glob';
//import { Command } from 'commander';
//import {ErrorHandler} from '../global_helpers/middlewares/errorHandler';
//import asyncHandler  from '../global_helpers/middlewares/errorHandler';
import Decimal from 'decimal.js';
import logger from './../global_helpers/logger';

import { createRequire } from "module";
const require = createRequire(import.meta.url);

// Routes
import authenticationRoutes from '../routes/authentication.routes';
import ordenesCompraRoutes from '../routes/ordenesCompra.routes';
import codificacionProductosRoutes from '../routes/codificacionProductos.routes';
import pedidosCliente from '../routes/pedidosCliente.routes';
import planillasDespacho from '../routes/planillasDespacho.routes';
import pedidosFarmacias from '../routes/pedidosFarmacias.routes';
import parametrizacionProductos from '../routes/parametrizacionProductos.routes';
import actasTecnicasRoutes from '../routes/actasTecnicas.routes';
import kardexRoutes from '../routes/kardex.routes'
import documentosBodegasRoutes from '../routes/documentosbodegas.routes';
import dispensacionHC from '../routes/dispensacionHc.routes';
import firmaPaciente from '../routes/firmaPaciente.routes';
import E008Routes from '../routes/documentosBodegas/E008.routes';
import asignacionPedidos from '../routes/asignacionPedidos.routes';
import separacionPedidos from '../routes/separacionPedidos.routes';
import facturacionProveedores from '../routes/facturacionProveedores.routes';
import sincronizacionDocumentos from '../routes/sincronizacionDocumentos.routes';
import rotulos from '../routes/rotulos.routes';
import validacionDespachos from '../routes/validacionDespachos.routes';
import auditoriaPedidos from '../routes/auditoriaPedidos.routes';
import autorizacionesProductos from '../routes/autorizacionesProductos.routes';
import autorizacionesAjustes from '../routes/autorizacionesAjuste.routes';
import facturacionDespachos from '../routes/facturacionDespachos.routes';
import notasProveedores from '../routes/notasProveedores.routes';
import trazabilidadPendientesRoutes from '../routes/trazabilidadPendientes.routes'
import pqrs from '../routes/pqrs.routes';
import temperaturas from '../routes/temperaturas.routes';
import openFilesExternals from '../routes/openFilesExternals.routes';

import formulacionExterna from '../routes/formulacionExterna.routes';
import I007Controller from '../routes/documentosBodegas/I007.routes';
import E009Controller from '../routes/documentosBodegas/E009.routes';
import I012Controller from '../routes/documentosBodegas/I012.routes';
import I014Controller from '../routes/documentosBodegas/I014.routes';
import I015Controller from '../routes/documentosBodegas/I015.routes';
import ABC1Controller from '../routes/documentosBodegas/ABC1.routes';
import I008Controller from '../routes/documentosBodegas/I008.routes';
import I011Controller from '../routes/documentosBodegas/I011.routes';
import I013 from '../routes/documentosBodegas/I013.routes';
import E017Controller from '../routes/documentosBodegas/E017.routes';
import EOO3Controller from '../routes/documentosBodegas/E003.routes';
import IOO3Controller from '../routes/documentosBodegas/I003.routes';
import T001Controller from '../routes/documentosBodegas/T001.routes';
import { z } from "zod"

//controller
import AuthenticationController from '../sources/authentication/authentication.controller';
import openFilesExternalsController from '../sources/openFilesExternals/openFilesExternals.controller';
const Authentication: AuthenticationController = new AuthenticationController();
const openFilesExternal: openFilesExternalsController = new openFilesExternalsController();

//import PostRoutes from '../routes/post.routes'

export class App {
    app: Application;
    redis_client:any; //por ahora acá no se está usando
    Global: any;
    program: any;
    constructor(
        private port?: number | string
    ) {
        this.Global = new Global();
        //this.program = new Command();
        this.app = express();
        this.app.use((req, res, next) => {
            requestContext.run(new Map(), () => next());
        });
        this.settings();
        this.middlewares();
        this.setAuthentication();
        this.configurarDecimal();
        this.routes();
        this.configurarZodGlobal();
        //estructura lib/Hosts
        //const Hosts = ['localhost', /*Host local a permitir*//];
        //export default Hosts;
        this.redis_client = new Redis().redis_client;
        //console.log("el puerto deeel set: ",this.app);
    }

    private settings() {
        if(process.argv.find((txt) => txt === '-prod'))
            Settings.prod = true;

        this.app.set('port', this.port || process.env['PORT'] || 3000);
        process.on('unhandledRejection', (reason:any, promise:any) => {
            if(glob.trx && !glob.trx.isCompleted()){
                console.log('Tiene transacción ----------------------------------------------');
                glob.trx.rollback();
            }
            console.log('unhandledRejection -----------------------------------------', reason);
            console.log('unhandledRejection -----------------------------------------', promise);
            let trx = this.Global.getSValue('trx');
            // console.log('trx ::::::::::::::...', trx);
            if(trx){
                console.log('vamos biennnnnnnn ----------------------------------------------', trx.isCompleted());
                if(!trx.isCompleted())
                    trx.rollback();
            }
            this.Global.registrarLog({data: reason, archivo:'general', tipo: 'e'});
        });
        process.on('uncaughtException', (reason:any, promise:any) => {
            if(glob.trx && !glob.trx.isCompleted()){
                console.log('Tiene transacción ----------------------------------------------');
                glob.trx.rollback();
            }
            console.log('uncaughtException -----------------------------------------', reason);
            console.log('uncaughtException -----------------------------------------', promise);
            let trx = this.Global.getSValue('trx');
            // console.log('trx ::::::::::::::...', trx);
            if(trx){
                console.log('vamos biennnnnnnn ----------------------------------------------', trx.isCompleted());
                if(!trx.isCompleted())
                    trx.rollback();
            }
            this.Global.registrarLog({data: reason, archivo:'general', tipo: 'e'});
        });

        //No se pudo identificar la razon por la cual no funciona el commander, ya que no obtiene los parametros
        //PEro TAMBIEN SE ESTabLECE QUE POR HAORA EL UNICO ARGUMENTO QUE SE USA ES EL -P; POR LO CUAL SE VA ENCONTRAR UNA FORMA SENCILLA DE HACERLOS
        //ESTE ES EL CODIGO DEL DUSOFT ANTERIOR PARA OBTENER LOS ARGUMAENTOS
        /*
        this.program
            .version(Settings.version)
            .option('-P, --prod', 'Run server in Production mode')
            .option('-p, --port <n>', 'Run server on provided port', parseInt);

            //.option('-d, --dev', 'Run server in Development mode General')
            //.option('--d', 'Run server in Development mode')
            //.option('--d1', 'Run server in Development 1 mode')
            //.option('--d2', 'Run server in Development 2 mode')
            //.option('--d3', 'Run server in Development 3 mode')
            //.option('-t, --test', 'Run server in Testing mode')
            //.option('-e, --eco', 'Run server in Testing mode in ecodev')
            //.option('-P2, --prod2', 'Run server in Production mode')
            //.option('-P1, --prod1', 'Run server in Production mode')
            //.option('-P3, --prod3', 'Run server in Production mode')
            //.option('-Z, --dev170', 'Run server in base de datos 170')
            //.option('-c, --config', 'Output settings');

        console.log('process.argv',  process.argv)
        //se comenta este parametro unknown option '--unhandled-rejections=strict', debibo a que con el this.program.parse genraba error
        this.program.parse(process.argv);


        console.log('G.program.port', this.program.port)
        console.log('G.program.prod', this.program.prod)
        if (this.program.prod){
            Settings.prod = true;
        } if (this.program.port){
            //Setea el puertos
        }
        */

        //Por alguna razon si se pone en mayuscula no funciona por lo cual se hara en minuscula



        if(Settings.prod)
            console.log('PRODUCCION ***********************************************')
        else
            console.log('DESARROLLOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO')



    }


    private configurarZodGlobal() {
        const errorMapPersonalizado = (issue: any, ctx: any) => {

            if (issue.message && issue.message !== ctx.defaultError) {
                return { message: issue.message };
            }
            switch (issue.code) {
                case 'invalid_type':
                    if (issue.received === 'undefined' || issue.received === 'null') {
                        return { message: 'Este campo es obligatorio' };
                    }
                    return { message: `Se esperaba ${issue.expected}, pero se recibió ${issue.received}` };

                case 'invalid_date':
                    return { message: 'La fecha proporcionada no es válida' };

                case 'too_small':
                    if (issue.type === 'array') {
                        return { message: `La lista debe tener al menos ${issue.minimum} elemento(s)` };
                    }
                    if (issue.type === 'string') {
                        return { message: `Debe tener al menos ${issue.minimum} caracter(es)` };
                    }
                    if (issue.type === 'number') {
                        return { message: `El valor debe ser mayor o igual a ${issue.minimum}` };
                    }
                    break;

                case 'too_big':
                    if (issue.type === 'string') {
                        return { message: `No puede tener más de ${issue.maximum} caracter(es)` };
                    }
                    if (issue.type === 'number') {
                        return { message: `El valor debe ser menor o igual a ${issue.maximum}` };
                    }
                    break;

                case 'invalid_string':
                    if (issue.validation === 'email') return { message: 'Correo electrónico inválido' };
                    if (issue.validation === 'url') return { message: 'Enlace (URL) inválido' };
                    if (issue.validation === 'uuid') return { message: 'Identificador UUID inválido' };
                    break;

                case 'invalid_enum_value':
                    return { message: `Valor inválido. Se esperaba: ${issue.options.join(', ')}` };
            }

            return { message: ctx?.defaultError ?? "Entrada inválida" };
        };

        // Cast amigable para que Zod lo acepte sin chistar
        z.setErrorMap(errorMapPersonalizado as any);
    }

    configurarDecimal(){
        Decimal.set({
            precision: 20,
            rounding: Decimal.ROUND_HALF_EVEN
        });
    };

    private middlewares() {
        let port = Settings.frontendPort;
        this.app.use(morgan('dev'));
        // this.app.use(express.json());
        // // this.app.use(express.json({limit: '5mb'}));
        // // this.app.use(express.urlencoded({limit: '5mb', parameterLimit:100000, extended: false}));
        this.app.use((req, res, next) => {
            const originHeader = req.headers.origin;
            const method = req.method;
            const url = req.url;
            // const requestedHeaders = req.headers['access-control-request-headers'] || 'N/A';

            // console.log('----------------------------------------------------');
            // console.log(`[CORS DEBUG] Solicitud Entrante: ${method}`);
            // console.log(`[CORS DEBUG] Origen (Header 'Origin'): ${originHeader || 'N/A'}`);
            // if (method === 'OPTIONS') {
            //     console.log(`[CORS DEBUG] Cabeceras Solicitadas (Preflight): ${requestedHeaders}`);
            // }
            // console.log('----------------------------------------------------');
            if (!originHeader && !url.includes('/api/documents/files/')) {
                console.log(`[BLOQUEO] Intento de acceso sin origen (Posible N/A o Postman): ${method}`);
                return res.status(401).send({ error: true, payload: 'Acceso Denegado.' });
            }
            next();
        });
        this.app.use(express.json({ limit: '80mb' })); // Ajusta el límite según sea necesario
        this.app.use(express.urlencoded({ limit: '80mb', extended: true })); // Ajusta el límite según sea necesario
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
        this.app.use(_path+'/TrazabilidadPendientes', trazabilidadPendientesRoutes);
        this.app.use(_path+'/ListarCodificacionProductos', codificacionProductosRoutes);
        this.app.use(_path+'/ListarPedidosClientes', pedidosCliente);
        this.app.use(_path+'/ListarPedidosFarmacias', pedidosFarmacias);
        this.app.use(_path+'/ParametrizacionProductosClientes', parametrizacionProductos);
        this.app.use(_path+'/ListarActas', actasTecnicasRoutes);
        this.app.use(_path+'/ListarProductos', kardexRoutes);
        this.app.use(_path+'/documentosBodegas', documentosBodegasRoutes);
        this.app.use(_path+'/planillasDespacho', planillasDespacho);
        this.app.use(_path+'/dispensacionHC', dispensacionHC);
        this.app.use(_path+'/firmaPaciente', firmaPaciente);
        this.app.use(_path+'/documentosBodegas/E008', E008Routes);
        this.app.use(_path+'/AsignarPedidos', asignacionPedidos);
        this.app.use(_path+'/SeparacionPedidos', separacionPedidos);
        this.app.use(_path+'/facturacionProveedores', facturacionProveedores);
        this.app.use(_path+'/rotulosDespachos', rotulos);
        this.app.use(_path+'/validacionDespachos', validacionDespachos);
        this.app.use(_path+'/AuditarPedidos', auditoriaPedidos);
        this.app.use(_path+'/AutorizacionesProductos', autorizacionesProductos);
        this.app.use(_path+'/AutorizacionesAjustes', autorizacionesAjustes);
        this.app.use(_path+'/Despacho', facturacionDespachos);
        this.app.use(_path+'/formulacionExterna', formulacionExterna);
        this.app.use(_path+'/pqrs', pqrs);
        this.app.use(_path+'/notasProveedores', notasProveedores);
        this.app.use(_path+'/I007', I007Controller);
        this.app.use(_path+'/E009', E009Controller);
        this.app.use(_path+'/I012', I012Controller);
        this.app.use(_path+'/I013', I013);
        this.app.use(_path+'/I014', I014Controller);
        this.app.use(_path+'/I015', I015Controller);
        this.app.use(_path+'/ABC1', ABC1Controller);
        this.app.use(_path+'/I008', I008Controller);
        this.app.use(_path+'/I011', I011Controller);
        this.app.use(_path+'/E017', E017Controller);
        this.app.use(_path+'/E003', EOO3Controller);
        this.app.use(_path+'/I003', IOO3Controller);
        this.app.use(_path+'/T001', T001Controller);
        this.app.use(_path+'/sincronizacionDocumentos', sincronizacionDocumentos);
        this.app.use(_path + '/temperaturas', temperaturas);
        this.app.use(_path+'/openFilesExternals', openFilesExternals);

        //     let filename = file.replace('.ts','')
        //     let name = file.replace('.routes.ts','')
        //     let tmp = require('../' + path + filename);
        //     _this.app.use('/' + (name == 'index' ? '' :  name.toLowerCase()), tmp);
        // });

        /**
         * api con una ruta diferente para abrir archvivos externos
         */
        this.app.get('/api/documents/files/:carpeta/:filename', openFilesExternal.apiOpenExternaFiles);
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
    logger.info(`[${req.method}] ${url}`, {isApi: true});

    // 1. valida si esta logeado para consumir las api del dusoft 
    if (base[1] == "apiRoutes") {
        console.log("------------------- entramos en la validacion de setvalidarUsuario  -------------------");
        await Authentication.validarSesion(req, res, next);
        // await console.log("salimos de la valicacion *************************");
        // next();
    }
    // 2.Permitir la ruta de archivos externos(api/documents/files)
    else if (base[1] == "api" && base[2] == "documents" && base[3] == "files") {
        // await Authentication.validarSesion(req, res, next);
        return next(); 
    }

    // 3. permite realizar el login
    else if (base[1] == "authentication") {
        next();
    }
    else{
        res.status(400).send( { error:true, payload: 'Token Inválido' } );
        // next();
    }
}
