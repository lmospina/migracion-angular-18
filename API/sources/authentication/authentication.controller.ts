import {Request, Response, NextFunction} from 'express';
import AuthenticationHelper from './authentication.helpers';
import { IPayload } from './authentication.interface';
import jwt from 'jsonwebtoken';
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
        let obj = req.body;
        obj.password = await md5(req.body.password);

        try {
            //obtiene el usuario al que hace referencia el login
            const usuario = await this.AuthenticationHelper.verifyUser(obj);
            var params = {usuario_id:usuario.usuario_id, empresa_id:usuario.empresa_id, modulos:[]/*, limpiarCache:limpiarCache*/};
            //obtiene la parametrización del usuario
            const parametrizacionUsuario = await this.AuthenticationHelper.obtenerParametrizacionUsuario(params);
            //verificar conexiones múltiples
            const permisoConexion = await this.AuthenticationHelper.verificarConexionesMultiples();
            //guardar registro de conexión
            const guardarRegistroConexion = await this.AuthenticationHelper.guardarRegistroConexion();
            //genera el token del usuario
            const token = await this.AuthenticationHelper.generarToken(usuario);
            const registrarEnRedis = await this.AuthenticationHelper.registrarEnRedis(token, usuario.usuario_id, parametrizacionUsuario);
            //const guardarTokenCache = await this.AuthenticationHelper.guardarTokenCache(token, usuario.usuario_id);
            //const verificarTokenCache = await this.AuthenticationHelper.verificarTokenCache(token);

//guardar parametrización, esto es lo que guarda:
//var opciones = (parametrizacion.modulosJson && parametrizacion.modulosJson.dashboard) ? parametrizacion.modulosJson.dashboard.opciones : {};
//lo por usuario id tambien, pero no usa un hash, porque maneja el logout por db consultando
//cada 30 min db
//if(params.guardarResultadoEnCache){
//    G.redis.setex(llave, G.constants.expiracionCache, JSON.stringify(parametrizacion));
//}
//y guarda todo el objeto de la parametrizacion, incluyendo modulos y demas

            console.log("abajo la parametrizacion del usuario: -------------------------------");
            console.log("el resultado.error = ", parametrizacionUsuario.error);
            console.log("arriba la parametrizacion del usuario: -------------------------------");

            const response = {
                usuario: usuario,
                token:token
            };

            //res.header('auth-token', token);
            res.json(response);

        } catch (err) {
            err = this.Error.format(err);
            console.log('\nError is: ', err);
            res.json(err);
        }
    }

    logout(req:Request, res:Response) {}

    async register(req:Request, res:Response) {
        //no va a entrar acá si el token no está verificado
        //const verificarTokenCache = await this.AuthenticationHelper.verificarTokenCache(req.body.token);
        /*try {
            const tokenValido =  await this.AuthenticationHelper.verificarToken(req.body.token);
            console.log("respuesta verificacion de token: ");
            console.log(tokenValido);
            res.json({message:"enviaste token"})
        } catch (err) {
            console.log(err);
            res.json({message:"enviesto dio error"})
        }*/
        res.json({message:"sigue a este controlador, porque está bueno el token"})
    }

    async validarSesion(req:Request, res:Response, next: NextFunction) {
        console.log("si entra en la validación");
        const verificarTokenCache = await this.AuthenticationHelper.verificarTokenCache(req.body.token);
        try {
            const token = req.header('token');
            if (!token) return res.status(401).json('Acceso Denegado');
            const payload = jwt.verify(token, process.env['TOKEN_SECRET'] || '') as IPayload;
            next();
        } catch (err) {
            res.status(400).send('Token Inválido');
        }
    }
    
}








//Controller
/*
Usuarios.prototype.obtenerParametrizacionUsuario = function(req, res){
    var that = this;

    var args = req.body.data;
    
    
    if(args.parametrizacion_usuarios === undefined){
        res.send(G.utils.r(req.url, 'La sintaxis del request no es valida', 404, {}));
        return;
    }
    
    var usuario_id = args.parametrizacion_usuarios.usuario_id;
    var empresa_id = args.parametrizacion_usuarios.empresa_id;

    if (usuario_id === undefined || usuario_id.length === 0 ) {
        res.send(G.utils.r(req.url, 'El id del usuario no esta definido', 404, {}));
        return;
    }
    
    if (usuario_id === undefined || usuario_id.length === 0 ) {
        res.send(G.utils.r(req.url, 'El id del usuario no esta definido', 404, {}));
        return;
    }
    
    if (empresa_id === undefined || empresa_id.length === 0 ) {
        res.send(G.utils.r(req.url, 'El id de la empresa no esta definido', 404, {}));
        return;
    }
    
    var limpiarCache = args.parametrizacion_usuarios.limpiar_cache;

    that.m_usuarios.obtenerParametrizacionUsuario({usuario_id:usuario_id, empresa_id:empresa_id, modulos:[], limpiarCache:limpiarCache}, function(err, parametrizacion){

        if(err){
            res.send(G.utils.r(req.url, 'Se genero un error', 403, {}));
            return;
        }

        res.send(G.utils.r(req.url, 'Parametrizacion de usuario', 200, {parametrizacion_usuarios: {parametrizacion: parametrizacion}}));
    });
    
    
    
};*/






// Controllers para el login
/*
UsuariosModel.prototype.obtenerParametrizacionUsuario = function(params, callback) {
    var that = this;

    var parametrizacion = {};
    var empresa_id = params.empresa_id;
    var usuario_id = params.usuario_id;
    var llave = G.constants.llavesCache().USURIO_PARAMETRIZACION + "_" + usuario_id; 
    
    //Guardar resultado en cache por defecto es true
    params.guardarResultadoEnCache = (params.guardarResultadoEnCache === undefined || params.guardarResultadoEnCache === null) ?  true : false;
    
    G.redis.get(llave,function(err, resultado){
        //Mientras se arregla el bug de la cache
        if(true){
        //if(!resultado || params.limpiarCache){
     
            //obtiene el rol del usuario
            that.obtenerRolUsuarioPorEmpresa(empresa_id, usuario_id, function(err, rol) {
              
                //el usuario no tiene un rol asignado como predeterminado
                if (!rol || !rol.id) {
                    callback(err, parametrizacion);
                    return;
                }

                //obtiene los modulos del usuario
                that.m_modulo.listarModulosUsuario(rol.id, empresa_id, usuario_id, params.modulos, function(err, modulos) {
                    if (err) {
                        callback(err);
                        return;
                    }

                    parametrizacion.rol = rol;

                    //obtiene las opciones correspondientes de cada modulo
                    __asignarOpcionesModulo(that, modulos, 0, rol.id, empresa_id, usuario_id, function(err, modulos) {

                        if (err) {
                            callback(err);
                            return;
                        }
                        __asignarVariablesModulo(that, modulos, 0, function(err, modulos) {

                            if (err) {
                                callback(err);
                                return;
                            }

                            parametrizacion.modulos = modulos;
                            parametrizacion.modulosJson = __serializarJson(parametrizacion.modulos);
                            
                            //obtiene los centros de utilidad basado en la empresa del usuario
                            that.obtenerCentrosUtilidadUsuario(empresa_id, usuario_id, false, undefined, "", function(err, rows) {
                                if (err) {
                                    callback(err);
                                    return;
                                }


                                if (rows.length === 0) {
                                    
                                    if(params.guardarResultadoEnCache){
                                        G.redis.setex(llave, G.constants.expiracionCache, JSON.stringify(parametrizacion));
                                    }
                                    
                                    callback(err, parametrizacion);
                                    return;
                                }

                                //asigna las bodegas del centro de utilidad
                                __obtenerBodegasCentroUtilidadUsuario(that, 0, empresa_id, usuario_id, rows, function(err, centros) {

                                    parametrizacion.centros_utilidad = centros;
                                    
                                    if(params.guardarResultadoEnCache){
                                        G.redis.setex(llave, G.constants.expiracionCache, JSON.stringify(parametrizacion));
                                    }
                                    
                                    callback(err, parametrizacion);
                                });


                            });
                        });
                    });

                });

            });
            
        } else {
          
            callback(err, JSON.parse(resultado));
        }        
    });
};
*/