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
        console.log(req.body);
        obj.password = await md5(req.body.password);

        try {
            const usuario = await this.AuthenticationHelper.verifyUser(obj);
            const token = await this.AuthenticationHelper.generarToken(usuario);

            console.log('response2: ', usuario, '\n');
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

    validarSesion(req:Request, res:Response, next: NextFunction) {
        console.log("si entra en la validación");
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