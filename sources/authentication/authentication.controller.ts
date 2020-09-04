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

    async enviarClaveTemporal(req:Request, res:Response){
        const username = req.query.username;
        try{
            //genera el código aleatorio
            const claveTemporal = this.AuthenticationHelper.generarCodigoAleatorio();
            //se obtiene el correo del usuario mediante el username
            const usuario = await this.AuthenticationHelper.obtenerUsuarioPorUsuario(username);
            if(usuario.error){ throw usuario }
            //guarda el codigo temporal en el redis
            const guardarClaveTemporalRedis = await this.AuthenticationHelper.guardarClaveTemporalRedis(username, claveTemporal);
            if(guardarClaveTemporalRedis.error){ throw { error:true, payload:"Su clave no se generó correctamente, por favor comuníquese con el administrador" } };
            //Envía el codigo aleatorio al correo del usuario
            console.log("este es el correo del usuario ", usuario.payload.email, ". ----------------- . ", "por ahora envía a desarrollo2@duanaltda.com");
            const envioEmail = await this.Global.enviarCorreo("desarrollo2@duanaltda.com"/*usuario.payload.email*/, "", "", "Asunto de prueba", "Su Contraseña Temporal de Acceso es: " + claveTemporal, "pedro.meneses@duanaltda.com");
            if(envioEmail.error){ throw envioEmail } else { res.send({ error:false, payload:"Su contraseña temporal ha sido enviada a su correo" }) }
        }catch (err) {
            //err = this.Error.format(err);
            console.log("FINALIZA EL ENVIO DE LA CONTRASEÑA ERROR__________");
            console.log('\nError is: ', err);
            res.json(err);
        }

        //this.Global.enviarCorreo("desarrollo2@duanaltda.com", "", "", "Asunto de prueba", "Mensaje de Prueba", "pedro.meneses@duanaltda.com");
    }

    async login(req:Request, res:Response) {
        const md5:any = require('md5');
        let obj = req.body;
        obj.claveTemporal = obj.password;
        obj.password = await md5(req.body.password);

        try {

            //test email sender
            //this.Global.enviarCorreo("desarrollo2@duanaltda.com", "", "", "Asunto de prueba", "Mensaje de Prueba", "pedro.meneses@duanaltda.com");
            console.log("OBJETO ENVIADO COMO PARAMETRO ",obj);
            //Verificar si se va a loguear con contraseña temporal o con contraseña normal
            const consultarClaveTemporal = await this.AuthenticationHelper.consultarClaveTemporal(obj);
            console.log("consultó la clave temporal ", consultarClaveTemporal);
            //si si encontró la clave temporal mediante el username, traiga los datos del usuario
            //que ejecute una función u otra (podrías usar un operador ternario)

            //obtiene el usuario al que hace referencia el login
            const usuario = await this.AuthenticationHelper.verifyUser(obj, consultarClaveTemporal.error);
            console.log("RESPUEST EN CONTROLLER OBTENIENDO USUARIO",usuario)
            var params = {usuario_id:usuario.usuario_id, empresa_id:usuario.empresa_id, modulos:[]};

            //obtiene la parametrización del usuario
            const parametrizacionUsuario = await this.AuthenticationHelper.generarObjParametrizacionUsuario(params);
            if(parametrizacionUsuario.error){ throw parametrizacionUsuario };

            //verificar si el usuario tiene permiso para conexiones múltiples (devuelve un booleano)
            const permisoConexionesMultiples = await this.AuthenticationHelper.permisoConexionesMultiples(parametrizacionUsuario.payload);

            //define si se loguea al usuario o no, dependiendo del permiso de conexiones y las sesiones activas (devuelve un booleano)
            const permitirLogin = await this.AuthenticationHelper.permitirLogin(permisoConexionesMultiples, usuario.usuario_id);
            if(!permitirLogin){ throw "Este usuario no permite sesiones múltiples." }

            //genera el token del usuario, en caso de permitir su login
            const token = await this.AuthenticationHelper.generarToken(usuario.usuario_id);
            console.log("TOKEN PARA EL USUARIO LOGUEADO: \n", token);

            //guarda el un hash en redis con la información de login de usuario y guarda el token que expira automáticamente
            const registrarEnRedis = await this.AuthenticationHelper.registrarEnRedis(token, usuario.usuario_id, parametrizacionUsuario.payload);

            const response = {
                token:token,
                usuario: parametrizacionUsuario.payload
            };
            console.log("FINALIZA LOGIN EXITOSO__________");
            console.log("RESPUESTA DE LOGIN ", response)
            //res.header('auth-token', token);
            res.json(response);
        } catch (err) {
            err = this.Error.format(err);
            console.log("FINALIZA LOGIN ERROR__________");
            console.log('\nError is: ', err);
            res.json(err);
        }
    }

    async logout(req:Request, res:Response) {   
        const token = req.header('token');
        //this.AuthenticationHelper.logout(token);
        try{
            const eliminarToken = await this.AuthenticationHelper.eliminarToken(token);
            console.log("valor de eliminar token: ", eliminarToken);
        
            if(eliminarToken.error) throw eliminarToken;
            if(eliminarToken.status == 1) { res.send(eliminarToken); return true}; 
        
            const usuario_id = eliminarToken.payload;
            console.log("este es el user_id traido en payload ", usuario_id);
        
            const eliminarSesion = await this.AuthenticationHelper.eliminarSesion(usuario_id);
            if(eliminarSesion.error) throw eliminarToken;

            //cuando elimine la sesión retorna  
            res.send(eliminarSesion);
            return true;
        }catch(err){
            res.send(err);
            return false;
        }
    }

    async register(req:Request, res:Response) {
        //Sólo llegará a este controlador si ha pasado la verificación del token
        res.json({message:"sigue a este controlador, porque está bueno el token"});
    }

    async obtenerEmpresasUsuario(req:Request, res:Response){
        //si llega acá es porque paso la validación del token
        //si es así, genere nuevo token y devuelvalo al usuario
        const newToken = res.getHeader("newToken");
        console.log("el token refresh: ",newToken);
        const usuario_id = req.query.usuario_id;
        console.log("los parametros de obtenerEmpresasUsuario: ", usuario_id);
        try{
            const empresasUsuario = await this.AuthenticationHelper.obtenerEmpresasUsuario(usuario_id);
            console.log("respuesta de empresasUsuario : ", empresasUsuario);
            empresasUsuario.newToken = newToken;
            res.send(empresasUsuario);
            return true;
        }catch(err){
            console.log("entra en      el error");
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }
    }

    async obtenerCentrosUtilidadEmpresa(req:Request, res:Response){

        //si llega acá es porque paso la validación del token
        //si es así, genere nuevo token y devuelvalo al usuario
        const newToken = res.getHeader("newToken");

        const empresa_id = req.query.empresa_id;
        console.log("los parametros de obtenerCentroUtilidadEmpresa: ", empresa_id);
        try{
            const centrosUtilidadEmpresa = await this.AuthenticationHelper.obtenerCentrosUtilidadEmpresa(empresa_id);
            console.log("respuesta de centrosUtilidadEmpresa : ", centrosUtilidadEmpresa);
            centrosUtilidadEmpresa.newToken = newToken;
            res.send(centrosUtilidadEmpresa);
            return true;
        }catch(err){
            console.log("entra en error obtenerCentrosUtilidadEmpresa");
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }
    }

    async obtenerBodegasEmpresaCentroUtilidad(req:Request, res:Response){

        //si llega acá es porque paso la validación del token
        //si es así, genere nuevo token y devuelvalo al usuario
        const newToken = res.getHeader("newToken");

        const token = req.header('token');
        console.log("el header desde la verificacion: ",res.getHeader("newToken"));


        const empresa_id = req.query.empresa_id;
        const centro_utilidad_id = req.query.centro_utilidad_id;

        try{
            const bodegasEmpresaCentroUtilidad = await this.AuthenticationHelper.obtenerBodegasEmpresaCentroUtilidad(empresa_id, centro_utilidad_id);
            console.log("respuesta de bodegasEmpresaCentroUtilidad : ", bodegasEmpresaCentroUtilidad);
            bodegasEmpresaCentroUtilidad.newToken = newToken;
            res.send(bodegasEmpresaCentroUtilidad);
            return true;
        }catch(err){
            console.log("entra en error obtenerBodegasEmpresaCentroUtilidad");
            const response = { error: true, payload:err, newToken: newToken};
            res.send(response);
            return false;
        }
    }



    //validar sesion debe generar un nuevo token, guardarlo y darselo al usuario.

    /*

        - cree otro token
        - guardelo 
        - devuelvalo al usuario
        - en todas las peticiones, efectual la función que lo guarde
        - cómo añadir la respuesta al siguiente controller??

    */

    //middleware que valida el token de usuario en cada petición
    async validarSesion(req:Request, res:Response, next: NextFunction) {
        console.log("VALIDACION DE TOKEN ---------------------");
        //verifica si el token es válido (si no ha expirado)
        try {
            const token = req.header('token');
            console.log("enviado: ",token);

            //verifica que el si se haya enviado un token en la petición
            if (!token) return res.status(401).json('Acceso Denegado');

            //verifica que el token sea válido y obtiene la información de su payload (si no lo es, esto entrará en el catch)
            const verificarToken = await this.AuthenticationHelper.verificarToken(token);          

            //verifica que el token esté registrado en el redis y su valor sea el _id que viene en el token decodificado
            const verificarTokenCache = await this.AuthenticationHelper.verificarTokenCache(token);
            if(!(verificarTokenCache.error) && verificarToken._id == verificarTokenCache.payload) {
                //incluso desde aca podrias enviarle la parametrizacion y sacar esa parte del helper
                //Se verifico el token, se genera uno nuevo, actuliza sesión de usuario y se añade al header para ser leido por
                //el siguiente controlador
                const tokenRefresh = await this.AuthenticationHelper.generarTokenRefresh(token, verificarToken._id);
                console.log("resultado de tokenRefresh antes del next: ",tokenRefresh);
                res.setHeader("newToken", tokenRefresh.payload);
                console.log("el header traido desde el middleware : ",res.getHeader("newToken"));
                next();
            } else {
                //No se pudo verificar el token
                res.status(400).send( { error:true, payload: 'Token Inválido' } );
            };

        } catch (err) {
            console.log(err);
            res.status(400).send( { error:true, payload: 'Token Inválido' } );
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