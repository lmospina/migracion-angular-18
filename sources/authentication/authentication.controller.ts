import { Request, Response, NextFunction } from 'express';
import AuthenticationHelper from './authentication.helpers';
import { IPayload } from './authentication.interface';
import jwt from 'jsonwebtoken';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import { glob } from '../../global_helpers/glob';
import Cnts from '../../lib/Constants';

import { createRequire } from "module";
const require = createRequire(import.meta.url);

import process from 'process';

export default class AuthenticationController {
    AuthenticationHelper: AuthenticationHelper;
    Error: any;
    Global: any;

    constructor() {
        this.AuthenticationHelper = new AuthenticationHelper();
        this.Error = new Error();
        this.Global = new Global();
    }

    frontEnd(req: Request, res: Response) {
        console.log('In the method "frontEnd"');
        //res.set('Content-Type', 'text/html');
        //res.write('<h3>Aca debe cargar el index!!</h3>');
        //res.end();
        console.log(process.cwd());
        res.sendFile(`${process.cwd()}/dist/dusoftNuevo/index.html`);
    }

    async forgotPassword(req: Request, res: Response) {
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

    async enviarClaveTemporal(req: Request, res: Response) {
        const username = req.query['username'];
        try {
            //genera el código aleatorio
            const claveTemporal = this.AuthenticationHelper.generarCodigoAleatorio();
            //se obtiene el correo del usuario mediante el username
            const usuario = await this.AuthenticationHelper.obtenerUsuarioPorUsuario(username);
            console.log("RESULTADO DE OBTENER USUARIO POR USUARIO********", usuario)
            if (usuario.error) { throw usuario }
            //guarda el codigo temporal en el redis
            const guardarClaveTemporalRedis = await this.AuthenticationHelper.guardarClaveTemporalRedis(username, claveTemporal);
            if (guardarClaveTemporalRedis.error) { throw { error: true, payload: "Su clave no se generó correctamente, por favor comuníquese con el administrador" } };
            //Envía el codigo aleatorio al correo del usuario
            console.log("este es el correo del usuario ", usuario.payload.email, ". ----------------- . ", "por ahora envía a desarrollo2@duanaltda.com");
            const envioEmail = await this.Global.enviarCorreo("desarrollo2@duanaltda.com"/*usuario.payload.email*/, "", "", "Asunto de prueba", "Su Contraseña Temporal de Acceso es: " + claveTemporal, "pedro.meneses@duanaltda.com");
            if (envioEmail.error) { throw envioEmail } else { res.send({ error: false, payload: "Su contraseña temporal ha sido enviada a su correo" }) }
        } catch (err) {
            //err = this.Error.format(err);
            console.log("FINALIZA EL ENVIO DE LA CONTRASEÑA ERROR__________");
            console.log('\nError is: ', err);
            res.json(err);
        }

        //this.Global.enviarCorreo("desarrollo2@duanaltda.com", "", "", "Asunto de prueba", "Mensaje de Prueba", "pedro.meneses@duanaltda.com");
    }

    async login(req: Request, res: Response) {
        const md5: any = require('md5');
        let obj = req.body;
        obj.claveTemporal = obj.password;
        obj.password = await md5(req.body.password);

        // try {

        //test email sender
        //this.Global.enviarCorreo("desarrollo2@duanaltda.com", "", "", "Asunto de prueba", "Mensaje de Prueba", "pedro.meneses@duanaltda.com");
        console.log("OBJETO ENVIADO COMO PARAMETRO ", obj);
        //Verificar si se va a loguear con contraseña temporal o con contraseña normal
        const consultarClaveTemporal = await this.AuthenticationHelper.consultarClaveTemporal(obj);
        console.log("consultó la clave temporal ", consultarClaveTemporal);
        //si si encontró la clave temporal mediante el username, traiga los datos del usuario
        //que ejecute una función u otra (podrías usar un operador ternario)

        //obtiene el usuario al que hace referencia el login
        const usuario = await this.AuthenticationHelper.verifyUser(obj, consultarClaveTemporal.error);
        console.log("RESPUEST EN CONTROLLER OBTENIENDO USUARIO", usuario)
        var params = { usuario_id: usuario.usuario_id, empresa_id: usuario.empresa_id, modulos: [] };

        //verifica si el usuario está activo, su cuenta no ha caducado y/o su contraseña sigue vigente
        const verificarCaducidadCuentaPassword = await this.AuthenticationHelper.verificarCaducidadCuentaPassword(usuario);
        if (verificarCaducidadCuentaPassword.error) { throw verificarCaducidadCuentaPassword };

        //obtiene la parametrización del usuario
        const parametrizacionUsuario = await this.AuthenticationHelper.generarObjParametrizacionUsuario(params);
        if (parametrizacionUsuario.error) { throw parametrizacionUsuario };

        //verificar si el usuario tiene permiso para conexiones múltiples (devuelve un booleano)
        const permisoConexionesMultiples = await this.AuthenticationHelper.permisoConexionesMultiples(parametrizacionUsuario.payload);


        //Obtiene las bodegas en las cuales se pueden hacer pedidos
        const bodegasPedidos = await this.AuthenticationHelper.AuthenticationQuery.listarBodegasPedidos();
        console.log('bodegasPedidos ::::::::::::::::::::::::::::::', bodegasPedidos);

        parametrizacionUsuario.payload.bodegasPedidos = bodegasPedidos;


        //define si se loguea al usuario o no, dependiendo del permiso de conexiones y las sesiones activas (devuelve un booleano)
        const permitirLogin = await this.AuthenticationHelper.permitirLogin(permisoConexionesMultiples, usuario.usuario_id);
        if (!permitirLogin) { throw { msg: "Este usuario no permite sesiones múltiples." } }

        //genera el token del usuario, en caso de permitir su login
        const token = await this.AuthenticationHelper.generarToken(usuario.usuario_id);
        console.log("TOKEN PARA EL USUARIO LOGUEADO: \n", token);

        //guarda el un hash en redis con la información de login de usuario y guarda el token que expira automáticamente
        const registrarEnRedis = await this.AuthenticationHelper.registrarEnRedis(token, usuario.usuario_id, parametrizacionUsuario.payload);

        const response = {
            token: token,
            usuario: parametrizacionUsuario.payload
        };
        console.log("FINALIZA LOGIN EXITOSO__________");
        console.log("RESPUESTA DE LOGIN (descomenta para ver la parametrizaciòn)"/*, response*/)
        //res.header('auth-token', token);
        res.json(response);
        // } catch (err) {
        //     console.log('\nError is: ', err);
        //     throw err;
        //     // err = this.Error.format(err);
        //     console.log("FINALIZA LOGIN ERROR__________");
        //     console.log('\nError is: ', err);
        //     res.json(err);
        // }
    }

    async login2(req: Request, res: Response) {
        const md5: any = require('md5')
        let obj = req.body
        obj.claveTemporal = obj.password
        obj['ip']
        // obj.password = await md5(req.body.password)

        obj['ip'] = ((req.headers['x-forwarded-for'] || req.connection.remoteAddress) as string).replace(/^.*:/, '');

        let response = await this.AuthenticationHelper.login(obj)
        res.json(response)
    }

    async obtenerParametrizacionUsuario(req: Request, res: Response) {

        let data: any = req.query;
        console.log('obtenerParametrizacionUsuario ==========>', data);
        let campos = [
            { op: 'empresaId', txt: 'empresa' },
            { op: 'usuarioId', txt: 'usuario' },
        ];
        let validacion = this.Global.validarCampos(data, campos);
        if (validacion) { res.status(402).send({ error: true, payload: { msg: validacion } }); return; }

        const parametrizacionUsuario = await this.AuthenticationHelper.generarObjParametrizacionUsuario({ usuario_id: data.usuarioId, empresa_id: data.empresaId, centro_utilidad_id: data.centroUtilidadId, bodega_id: data.bodegaId, modulos: [] }, true);
        if (parametrizacionUsuario.error) { throw parametrizacionUsuario };
        let parametrizacion = parametrizacionUsuario.payload;

        if (await this.Global.setRds(`param-${data.usuarioId}`, JSON.stringify(this.AuthenticationHelper.serializarJsonRutas(parametrizacion.modulos)))) {
            parametrizacion.modulos = parametrizacion.modulos.map((item) => {
                delete item.api;
                return item;
            })
            res.send(this.Global.r({ error: false, payload: parametrizacion }));
        } else
            res.status(500).send(this.Global.r({ error: true, msg: 'Error al obtener la parametrizacion del usuario' }));
    }

    async cerrarSesiones(req: Request, res: Response) {
        let cerrarSesiones = await this.AuthenticationHelper.cerrarSesiones(req.body)
        res.send(this.Global.r({ error: false, payload: cerrarSesiones }));
    }

    async logout(req: Request, res: Response) {
        // const token = req.header('token');
        const authHeader = req.header('authorization');
        if (!authHeader) {
            res.status(401).send({ error: true, payload: 'Acceso Denegado.' });
            return;
        }
        const [scheme, token] = authHeader.split(' ');
        //this.AuthenticationHelper.logout(token);
        try {
            const eliminarToken = await this.AuthenticationHelper.eliminarToken(token);
            console.log("valor de eliminar token: ", eliminarToken);

            if (eliminarToken.error) throw eliminarToken;
            if (eliminarToken.status == 1) { res.send(eliminarToken); return true };

            const usuario_id = eliminarToken.payload;
            console.log("este es el user_id traido en payload ", usuario_id);

            const eliminarSesion = await this.AuthenticationHelper.eliminarSesion(usuario_id);
            if (eliminarSesion.error) throw eliminarToken;

            //cuando elimine la sesión retorna
            res.send(eliminarSesion);
            return true;
        } catch (err) {
            res.send(err);
            return false;
        }
    }

    async register(req: Request, res: Response) {
        //Sólo llegará a este controlador si ha pasado la verificación del token
        res.json({ message: "sigue a este controlador, porque está bueno el token" });
    }

    async ClaveTemporalCambiarPassword(req: Request, res: Response) {
        let obj = {
            userName: req.body.username,
            claveTemporal: req.body.clave_temporal
        }
        try {
            //valida que la clave temporal en el redis
            const claveTemporal = req.query['clave_temporal'];
            const consultarClaveTemporal = await this.AuthenticationHelper.consultarClaveTemporal(obj);
            console.log("consultó la clave temporal CAMBIAR PASSWORD", consultarClaveTemporal);
            if (consultarClaveTemporal.error) { throw consultarClaveTemporal }
            res.send(consultarClaveTemporal);
        } catch (err) {
            console.log("entra en el catch");
            res.status(404);
            res.send(err);
        }
    }

    async cambiarPassword(req: Request, res: Response) {

        const md5: any = require('md5');

        let obj = {
            userName: req.body.username,
            passNueva: req.body.passNueva,
            confirmarPassNueva: req.body.confirmarPassNueva
        }
        //console.log("este es req: ",req)
        try {
            //valida la validez de la contraseña y si está confirmada
            const validarNuevaPassword = this.Global.validarPasswordString(obj);
            console.log("VALIDACIÓN NUEVA CONTRASEÑA ", validarNuevaPassword);
            if (!validarNuevaPassword.valido) { throw validarNuevaPassword };
            //Si la nueva clave recibida es válida, cambia la contraseña, sino, responde con el error
            //codifica la password válida a md5
            obj.passNueva = await md5(req.body.passNueva);

            const cambiarPassword: any = await this.AuthenticationHelper.cambiarPassword(obj);
            if (cambiarPassword.error) { throw cambiarPassword };
            res.send(cambiarPassword);
        } catch (err) {
            console.log("entra en el catch de cambiarPassword / .controller", err);
            res.status(404);
            res.send(err);
        }
    }

    async obtenerEmpresasUsuario(req: Request, res: Response) {
        //si llega acá es porque paso la validación del token
        //si es así, genere nuevo token y devuelvalo al usuario
        const newToken = res.getHeader("newToken");
        //console.log("el token refresh: ",newToken);
        const usuario_id = req.query['usuario_id'] || req.query['usuarioId'];
        //console.log("obtenerEmpresasUsuario Controller ------------------------------- ",req.query);

        //console.log("los parametros de obtenerEmpresasUsuario: ", usuario_id);
        try {
            const empresasUsuario: any = await this.AuthenticationHelper.obtenerEmpresasUsuario(usuario_id);
            //console.log("respuesta de empresasUsuario : ", empresasUsuario);
            empresasUsuario.newToken = newToken;
            res.send(empresasUsuario);
            return true;
        } catch (err) {
            console.log("entra en      el error");
            const response = { error: true, payload: err, newToken: newToken };
            res.send(response);
            return false;
        }
    }

    async obtenerCentrosUtilidadEmpresa(req: Request, res: Response) {

        //si llega acá es porque paso la validación del token
        //si es así, genere nuevo token y devuelvalo al usuario
        const newToken = res.getHeader("newToken");

        const empresa_id = req.query['empresa_id'];
        console.log("los parametros de obtenerCentroUtilidadEmpresa: ", empresa_id);
        try {
            const centrosUtilidadEmpresa: any = await this.AuthenticationHelper.obtenerCentrosUtilidadEmpresa(empresa_id);
            //console.log("respuesta de centrosUtilidadEmpresa : ", centrosUtilidadEmpresa);
            centrosUtilidadEmpresa.newToken = newToken;
            res.send(centrosUtilidadEmpresa);
            return true;
        } catch (err) {
            console.log("entra en error obtenerCentrosUtilidadEmpresa");
            const response = { error: true, payload: err, newToken: newToken };
            res.send(response);
            return false;
        }
    }

    async obtenerCentrosUtilidadUsuario(req: Request, res: Response) {
        const newToken = res.getHeader("newToken");
        const empresa_id = req.query['empresa_id'];
        const usuario_id = req.query['usuario_id'];
        console.log("los parametros de obtenerCentroUtilidadEmpresa: ", empresa_id);
        try {
            const centrosUtilidadUsuario: any = await this.AuthenticationHelper.obtenerCentrosUtilidadUsuario(empresa_id, usuario_id, false, undefined, "");
            //console.log("respuesta de centrosUtilidadUsuario : ", centrosUtilidadUsuario);
            centrosUtilidadUsuario.newToken = newToken;
            res.send(centrosUtilidadUsuario);
            return true;
        } catch (err) {
            console.log("entra en error obtenercentrosUtilidadUsuario");
            const response = { error: true, payload: err, newToken: newToken };
            res.send(response);
            return false;
        }
    }

    async obtenerCentrosUtilidadUsuarioEmpresa(req: Request, res: Response) {
        const newToken = res.getHeader("newToken");
        const empresa_id = req.query['empresa_id'];
        const usuario_id = req.query['usuario_id'];
        console.log("los parametros de obtenerCentroUtilidadEmpresa: ", empresa_id);
        try {
            const centrosUtilidadUsuario: any = await this.AuthenticationHelper.obtenerCentrosUtilidadUsuarioEmpresa(empresa_id, usuario_id);
            centrosUtilidadUsuario.newToken = newToken;
            res.send(centrosUtilidadUsuario);
            return true;
        } catch (err) {
            console.log("entra en error obtenerCentrosUtilidadUsuarioEmpresa");
            const response = { error: true, payload: err, newToken: newToken };
            res.send(response);
            return false;
        }
    }

    async obtenerBodegasEmpresaCentroUtilidad(req: Request, res: Response) {

        //si llega acá es porque paso la validación del token
        //si es así, genere nuevo token y devuelvalo al usuario
        const newToken = res.getHeader("newToken");

        // const token = req.header('token');
        console.log("obtenerBodegasEmpresaCentroUtilidad ------------------ ", req.query);


        const empresa_id = req.query['empresa_id'];
        const centro_utilidad_id = req.query['centro_utilidad_id'];
        const login_id = req.query['login_id'] || req.query['usuarioId'];
        const empresa_id_perfil = req.query['empresa_id_perfil'] || req.query['empresaId'];

        try {
            const bodegasEmpresaCentroUtilidad: any = await this.AuthenticationHelper.obtenerBodegasEmpresaCentroUtilidad(empresa_id, centro_utilidad_id, login_id, empresa_id_perfil);
            //console.log("respuesta de bodegasEmpresaCentroUtilidad : ", bodegasEmpresaCentroUtilidad);
            bodegasEmpresaCentroUtilidad.newToken = newToken;
            res.send(bodegasEmpresaCentroUtilidad);
            return true;
        } catch (err) {
            console.log("entra en error obtenerBodegasEmpresaCentroUtilidad");
            const response = { error: true, payload: err, newToken: newToken };
            res.send(response);
            return false;
        }
    }

    async obtenerEmpresas(req: Request, res: Response) {
        let payload = await this.AuthenticationHelper.AuthenticationQuery.obtenerEmpresas();
        res.send(this.Global.r({ payload }));
    }

    async obtenerBodegasCentrosUtilidadEmpresa(req: Request, res: Response) {
        let data = req.query;
        let validacion = this.Global.validarCampos(data, [{ op: 'empresa', txt: 'empresa' }, { op: 'centroUtilidad', txt: 'centro utilidad' },]);
        if (validacion) throw { msg: validacion };
        let payload = await this.AuthenticationHelper.AuthenticationQuery.obtenerBodegasCentrosUtilidadEmpresa(data.empresa, data.centroUtilidad);
        res.send(this.Global.r({ payload }));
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
    async validarSesion(req: Request, res: Response, next: NextFunction): Promise<void> {
        //console.log("VALIDACION DE TOKEN ---------------------");
        //verifica si el token es válido (si no ha expirado)

        let url: string = req.originalUrl;
        let base = url.split("/");
        try {
            // const token = req.header('token');
            const authHeader = req.header('authorization');
            if (!authHeader) {
                res.status(401).send({ error: true, payload: 'Acceso Denegado.' });
                return;
            }
            const [scheme, token] = authHeader.split(' ');
            // console.log("enviado::::::::::: ", !token, token);

            //verifica que el si se haya enviado un token en la petición
            if (!token) {
                res.status(401).send({ error: true, payload: 'Acceso Denegado.' });
                return;
            }

            //verifica que el token sea válido y obtiene la información de su payload (si no lo es, esto entrará en el catch)
            const verificarToken = await this.AuthenticationHelper.verificarToken(token);
            // console.log('Este es el token', verificarToken);
            //verifica que el token esté registrado en el redis y su valor sea el _id que viene en el token decodificado
            const verificarTokenCache = await this.AuthenticationHelper.verificarTokenCache(token);
            if (!(verificarTokenCache.error) && verificarToken._id == verificarTokenCache.payload) {
                //incluso desde aca podrias enviarle la parametrizacion y sacar esa parte del helper
                //Se verifico el token, se genera uno nuevo, actuliza sesión de usuario y se añade al header para ser leido por
                //el siguiente controlador
                const tokenRefresh: any = await this.AuthenticationHelper.generarTokenRefresh(token, verificarToken._id);
                //console.log("resultado de tokenRefresh antes del next: ",tokenRefresh);
                res.setHeader("newToken", tokenRefresh.payload);
                // glob.newToken = tokenRefresh.payload;
                this.Global.setSValue('newToken', tokenRefresh.payload);
                //console.log("el header traido desde el middleware : ",res.getHeader("newToken"));
                // console.log('Epa **************************************************************************', this.Global.getRuta(url));
                // console.log('base[1] :::::::::::::::::::::::', base[1]);
                // console.log('Cnts.api :::::::::::::::::::::::', Cnts.api);
                if (base[1] == Cnts.api) {
                    next();
                    //11-25 Se comenta ya esto valida el rutas_api de la tabla modulos
                    //Y creo para validar que un usuari solo tenga acceso a las rutas de sus modulos y no a todos los del sistema.
                    // let empresa = req.query.empresaId || req.body.empresaId || req.header('empresaId') || null;
                    // //esta informacion la saca de rutas_api de la tabla modulos
                    // let param = await this.Global.getRds(`param-${verificarToken._id}`);
                    // //como viene en string  se le hace un parse y se le hace la validaciòn en caso de que no lo encuentre
                    // let parametrizacion = JSON.parse(param ? param : null);
                    // let rutaACtual = this.Global.getRuta(url);
                    // let empresaId = (parametrizacion ? parametrizacion[rutaACtual] : 0);
                    // console.log('param ==================================0<', param)
                    // console.log('parametrizacion ==================================0<', parametrizacion)
                    // console.log('rutaACtual ==================================0<', rutaACtual)
                    // console.log('empresa ==================================0<', empresa)
                    // if (empresaId) {
                    //     if (empresaId === empresa)
                    //         next();
                    //     else
                    //         res.status(400).send(this.Global.r({ error: true, payload: 'la empresa no esta definida' }));
                    // } else {

                    //     res.status(400).send({ error: true, payload: 'Error al obtener la parametrizacion' });
                    // }

                } else if(base[1] == Cnts.authentication)
                    next();
                else
                    res.status(401).send({ error: true, payload: 'Acceso Denegado.' });
            } else {
                //PENDIENTE; EN CASO DE QUE ENTRE AQUI REGISTRARLO EN EL LOGER
                //No se pudo verificar el token
                res.status(400).send({ error: true, payload: 'Token Inválido' });
            };

        } catch (err) {
            console.log(err);
            //res.status(400).send( { error:true, payload: 'Token Inválido' } );
            //Se cambia para que en caso de que el error sea de codigo no haga que el susuario inicie sesio de nuevo
            res.status(500).send(this.Global.r({ error: true, payload: 'Internal Error' }));
        }
    }

}
