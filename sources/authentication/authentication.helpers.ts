import AuthenticationQuery from './authentication.query';
import Error from '../../global_helpers/error/error.helpers';
import jwt from 'jsonwebtoken';
import Redis from '../../config/redis';
import { promisify } from 'util';
import { IPayload } from './authentication.interface';
import Global from '../../global_helpers/global.helpers';
import FacturacionDespachosHlp from './../facturacionDespachos/facturacionDespachos.helpers';
import GlobalQry from './../global/global.query';
// import { glob } from '../../global_helpers/glob'

class AuthenticationHelper {
  AuthenticationQuery: AuthenticationQuery;
  Error: Error;
  redis_client: any;
  token_expiration: any;
  clave_temporal_expiracion: any;
  ttl: any;
  Global: Global;
  readonly MOD_DOCS_BODEGAS = 40;

  constructor() {
    this.AuthenticationQuery = new AuthenticationQuery();
    this.Error = new Error();
    this.redis_client = new Redis().redis_client;
    this.token_expiration = 60 * 60; //(1 hora (el valor es en segundos))
    this.clave_temporal_expiracion = 60 * 3;//3 minuto;
    this.ttl = promisify(this.redis_client.ttl).bind(this.redis_client);
    this.Global = new Global();
  }


  fndsHlp(): FacturacionDespachosHlp { return new FacturacionDespachosHlp(); }
  gblQry(): GlobalQry { return new GlobalQry(); }


  async login(obj: any, trxn = null){
    let gblQry:GlobalQry = this.gblQry();
    var admin = obj.admin || false;
    let nombre_usuario = obj.userName;
    var contrasenia = obj.password;
    let device = (obj.device === undefined) ? '' : obj.device;
    let appId = (obj.appId === undefined) ? 'dusoft-web' : obj.appId;
    let socket = obj.socket;
    let usuario;
    let sesion_usuario;
    let conexiones;
    let _sesion_usuario
    let _conexiones = await this.AuthenticationQuery.obtenerConexionesActivas({usuario: obj.userName, appId: obj.appId})

    conexiones = _conexiones;

    let _usuario = await this.AuthenticationQuery.login(nombre_usuario, contrasenia, admin);
    // loginPropio se utliza para iniciar sesion con un usuario especifico,PD: tambien se debe comenetar
    //quitar
    // _usuario = await this.AuthenticationQuery.loginPropio(4248);
    console.log('_usuario ::::::::::::::::', _usuario);
    
    if (_usuario.length === 0) {
        throw {msg:'Usuario o Contraseña Invalidos'};
    } else {
      usuario = _usuario[0];
      usuario.socket = socket;
      usuario.device = device;
      usuario.appId = appId;
      usuario.socket_id = usuario.socket || usuario.socket_id;
      

      var parametrosPermisos = { 
          usuario_id:usuario.usuario_id, 
          empresa_id:usuario.empresa_id,
          modulos:['dashboard'], 
          convertirJSON:true,
          limpiarCache:true,
          guardarResultadoEnCache:false
      };

      // const usuarioVerify = await this.verifyUser(obj, true)
      var params = {usuario_id:_usuario[0].usuario_id, empresa_id:_usuario[0].empresa_id, modulos:[]};
      
      const parametrizacionUsuario = await this.generarObjParametrizacionUsuario(params);
      if(parametrizacionUsuario.error){ throw parametrizacionUsuario };

      const bodegasPedidos = await this.AuthenticationQuery.listarBodegasPedidos();
      parametrizacionUsuario.payload.bodegasPedidos = bodegasPedidos;

      const tiposIdTerceros = await gblQry.listarTipoDocumento();
      parametrizacionUsuario.payload.tiposIdTerceros = tiposIdTerceros;

      var opciones = (parametrizacionUsuario.payload.modulosJson && parametrizacionUsuario.payload.modulosJson.dashboard) ? parametrizacionUsuario.payload.modulosJson.dashboard.opciones : {};
      
      //loginPropio En caso de estar en prod y que el usuario no tenga sesion multiple, comentar esto
      if((conexiones.length > 0 && !opciones.sw_multiples_conexiones) && usuario.device!=='android'){
        throw {msg:"El usuario tiene sesiones activas",status: 409, payload: {conexiones : conexiones}};
      } 
      const token = await this.generarToken(usuario.usuario_id);
      console.log("TOKEN PARA EL USUARIO LOGUEADO: \n", token);
      usuario.auth_token = token
      // let trx = trxn ? trxn : await this.AuthenticationQuery.knex.transaction();
      // glob.trx = trx;
      let trx = await this.Global.crearTrx(trxn);
      _sesion_usuario = await this.AuthenticationQuery.set(usuario, trx)
      
      
      /* Se debe activar cuando este funcionando lo de cambio de contraseña
      if (usuario.pass_vencido) {
        throw {msg:'La contraseña ha caducado', obj: {auth_token: _sesion_usuario.auth_token, usuario_id: usuario.usuario_id} };
      }
      */

      sesion_usuario = _sesion_usuario;
      sesion_usuario.admin = usuario.sw_admin;
      usuario.ip = obj.ip;

      await this.AuthenticationQuery.guardarRegistroConexion(usuario, trx)

      await this.registrarEnRedis(usuario.auth_token, usuario.usuario_id, parametrizacionUsuario.payload);
      // if(!trxn) trx.rollback()
      if(!trxn) trx.commit()

      return {token: usuario.auth_token, usuario: parametrizacionUsuario.payload}
      // return G.Q.ninvoke(that.m_usuarios, "obtenerParametrizacionUsuario", parametrosPermisos);
    }
  }


  async verifyUser(obj: any, claveTemporal: any) {
    console.log("verifyUser ------------------------- ", claveTemporal, '\n !!claveTemporal ---------------------- ', !!claveTemporal);
    
    //verifica si el usuario se debe autenticar por clave temporal o por su contraseña
    //y dependiendo de eso obtiene la información del usuario.
    //si es false (no hubo error al verificar clave temporal) entonces obtiene el usuario por username
    //de lo contrario se hace el login por usuario y contraseña
    const response = (!!claveTemporal) ? await this.AuthenticationQuery.verifyCredentials(obj) : await this.AuthenticationQuery.verifyCredentials(obj, false);
    //console.log("RESPUESTA USUARIO POOOOR USUARIO ",response);
    let user: any = {};
    //console.log("respuesta login query: ", response);
    console.log("(!response || !response.rows.length)", (!response || !response.rows.length))
    console.log("(response.rows.length > 1)", (response.rows.length > 1))
    if (!response || !response.rows.length) {
      const error = { msg: 'Credenciales incorrectas!', status: 401 };
      this.Error.generate(error);
    } else if (response.rows.length > 1) {
      //console.log("la respuesta es: : \n", response)
      const error = { msg: 'Coincide más de un usuario en la validación de la clave!' };
      this.Error.generate(error);
    } else if (response.rows.length === 1) {
      user = response.rows[0];
      console.log("entra en (response.rows.length === 1)");
    }

    //user = response.rows[0];
    console.log("el user: ", user.activo);
    console.log("va a verificar si el usuario esta activo o no")
    if (user.activo != '1') {
      const error = { msg: 'Usuario inactivo!' };
      console.log("va a generar el error")
      this.Error.generate(error);
    }
    console.log("pasa la validacion, no error")
    return user;
  }

  //Esta función guarda en el token el usuario_id si se loguean con usuario y contraseña
  //Si el login se hace con una contraseña temporal, el valor guardado no será usuario_id sino el nombre de usuario
  async generarToken(usuario_id: any) {
    //console.log("usuario id: ", usuario_id, " TOKEN_SECRET: ", process.env['TOKEN_SECRET']);
    const token: string = jwt.sign({ _id: usuario_id, /*userInfo: JSON.stringify(JSON.parse(userObject))*/ }, process.env['TOKEN_SECRET'] || '', {
      expiresIn: this.token_expiration// valor en segundos 60 * 60 * 24
    });

    return await token;
  }

  async registrarEnRedis(token: string, usuario_id: any, parametrizacion: any) {
    try {
      //guarda en redis el token auto expirable (como clave), con su usuario_id como valor
      const tokenCache = await this.guardarTokenCache(token, usuario_id, this.token_expiration);
      // console.log("este es el token cache: ", tokenCache);
      if (tokenCache.error) { return tokenCache };
      //guarda la parametrizacion del usuario con el usuario_id como clave, fecha de logueo y boolean
      //logout, para controlar el logout por parte de usuario y por parte del cronjob
      const guardarSesionUsuario = await this.guardarSesionUsuario(parametrizacion);
      
      if (guardarSesionUsuario.error) { return guardarSesionUsuario } else { return { error: false, payload: guardarSesionUsuario.payload } };
    } catch (err) {
      console.log("Error en registrarEnRedis: ", err);
      return { error: true, payload: err };
    }
  }

  async guardarClaveTemporalRedis(username: any, claveTemporal: any) {
    try {
      //guarda en redis la clave temporal auto expirable (como valor), la clave usada es el username
      const claveTemporalCache = await this.guardarTokenCache(username, claveTemporal, this.clave_temporal_expiracion);
      console.log("ESTA ES LA CLAVE TEMPORAL: ", claveTemporalCache);
      if (claveTemporalCache.error) { return claveTemporalCache } else { return { error: false, payload: claveTemporalCache.payload } };
    } catch (err) {
      console.log("Error en guardar clave temporal: ", err);
      return { error: true, payload: err };
    }
  }

  async consultarClaveTemporal(obj: any) {
    console.log("OBJETO ENVIADO A consultarClaveTemporal ", obj);
    console.log(obj);
    const verificarTokenCache = await this.verificarTokenCache(obj.userName);
    console.log("VARIABLE RESPONSE VERIFICARTOKEN CACHE ", verificarTokenCache);
    if (verificarTokenCache.error) {
      return verificarTokenCache
    } else {
      //si está almacenada una clave de usuario, verificar aca que su valor corresponda con la clave temporal enviada

      console.log("CLAVE ENVIADA = ", obj.claveTemporal, " CLAVE ALMACENADA ES = ", verificarTokenCache.payload);
      if (obj.claveTemporal == verificarTokenCache.payload) {
        return verificarTokenCache
      } else {
        //Este mensaje no se muestra, debido a que se procede a la autenticaciòn por contraseña
        return { error: true, payload: "La clave temporal enviada no corresponde con la almacenada para este usuario" }
      }

      /*obj = { userName: 'mauricio.barrios',
  password: '30fcc4f87955f63591b47c478428a376',
  claveTemporal: '892650' }

  verificarTokenCache = { error: false, status: 1, payload: '943829' }
  */
    }
    //obj.password

    console.log("ACA LA RESPUESTA DE VERIFICAR CLAVE TEMPORAL ", verificarTokenCache);
    return verificarTokenCache;
  }

  actualizarUsuarioRedis() {

  }

  async generarTokenRefresh(tokenActual: string, usuario_id: any) {
    try {
      //genera el nuevo token
      const tokenRefresh = await this.generarToken(usuario_id);
      //obtener sesion de usuario
      const obtenerSesionUsuario = await this.obtenerSesionUsuario(usuario_id);
      const sesionUsuario = (obtenerSesionUsuario.error) ? null : obtenerSesionUsuario.payload;
      if (sesionUsuario == null) { return { error: true, payload: "Error al obtener la sesion de usuario" } };
      //obtener parametrizacion
      const parametrizacion = JSON.parse(sesionUsuario.parametrizacion);
      //console.log("parametrizacion de usuario recuperada de tokenRefresh ", parametrizacion.fecha_login);
      //registrar nuevo token y actualizar sesion
      const registrarEnRedis = await this.registrarEnRedis(tokenRefresh, usuario_id, parametrizacion);
      if (registrarEnRedis.error) { return { error: true, payload: "Error al actualizar sesion en redis" } };
      //borrar antiguo token (tal vez sea mejor dejar que expire, por ahora comentado)
      //const eliminaToken = await this.redis_client.del(tokenActual);
      //console.log("el antiguo token era: ", tokenActual, " el que se acaba de generar es: ", tokenRefresh);
      return { error: false, payload: tokenRefresh };
    } catch (err) {
      console.log("el error generado en generartokenRefresh es: ", err);
      return { error: true, payload: err };
    }



    /*

      async guardarSesionUsuario(parametrizacion: any){
        try{
          this.redis_client.hmset(parametrizacion.rol.usuario_id, {
            'fecha_login': Date.now(),
            'logout': false,
            'parametrizacion': JSON.stringify(parametrizacion)
          });
        }catch(err){
          return {error:true, payload:err};
        }
        const obtenerSesionUsuario = await this.obtenerSesionUsuario(parametrizacion.rol.usuario_id);
        console.log("sesion usuario retorno recibido, error = ", obtenerSesionUsuario.error);
        //retorna {error:boolean, payload:usuario_id_correspondiente_al_token_guardado || el_error}
        return obtenerSesionUsuario;
      }

    */

    //borra el antiguo token

  }

  async guardarTokenCache(token: string, usuario_id: any, tiempo_expiracion: any) {
    //console.log("token: ", token, " usuario_id : ", usuario_id, " tiempo_expiracion : ", tiempo_expiracion);
    let tokenOld = token
    try {
      // const guardarTokenCache = await this.redis_client.setex(token, tiempo_expiracion, usuario_id, tokenOld);
      const guardarTokenCache = await this.redis_client.setex(token, tiempo_expiracion, usuario_id);
      // console.log("guardarTokenCache ------------------------- ", guardarTokenCache);
      
    } catch (err) {
      return { error: true, payload: err };
    }
    const verificarTokenCache = await this.verificarTokenCache(token);
    //retorna {error:?, payload:usuario_id_correspondiente_al_token_guardado}
    return verificarTokenCache;
  }

  async verificarTokenCache(token: string) {
    //función usada tanto para verificar que se haya guardado el token en redis, como que se haya guardado la clave temporal
    //console.log("EL DATO QUE VERIFICA ", token);
    //const remaingTime = await this.ttl(token) || 0;
    //console.log("tiempo que le queda al token antes de expirar: ", remaingTime);
    //verifica que el token se encuentre registrado en el redis y retorna su valor (usuario_id)
    const obtenerValorToken = await this.redis_client.get(token)
      .then((usuario_id: any) => {
        if (usuario_id !== null) {
          //console.log("Clave encontrada en Redis, su valor almacenado es: ", usuario_id)
          //retorna el usuario_id correspondiente a ese token
          return { error: false, status: 1, payload: usuario_id };
        } else {
          console.log("clave no registrada...")
          return { error: true, status: 2, payload: "token no registrado" }
        }
      })
      .catch((err: any) => {
        return { error: true, status: 3, payload: err }
      });
    //console.log("resultado retornado desde verificarTokenCache: ", obtenerValorToken);
    return obtenerValorToken;
  }




  async verificarToken(token: string) {
    //verifica la validez del token con la libreria jwt
    try {
      var tokenDecodificado: any = await jwt.verify(token, process.env['TOKEN_SECRET'] || "") as IPayload;
      return tokenDecodificado;
    } catch (err) {
      return err
    };
  }

  async guardarSesionUsuario(parametrizacion: any) {
    try {
      this.redis_client.hmset(parametrizacion.rol.usuario_id, {
        'fecha_login': Date.now(),
        'logout': false,
        'parametrizacion': JSON.stringify(parametrizacion)
      });
    } catch (err) {
      return { error: true, payload: err };
    }
    const obtenerSesionUsuario = await this.obtenerSesionUsuario(parametrizacion.rol.usuario_id);
    // console.log("sesion usuario retorno recibido, error = ", obtenerSesionUsuario.error);
    //retorna {error:boolean, payload:usuario_id_correspondiente_al_token_guardado || el_error}
    return obtenerSesionUsuario;
  }

  async obtenerSesionUsuario(usuario_id: any) {
    console.log("el usuario_id que llega: ----------------------------- ", usuario_id);
    const sesionUsuario = await this.redis_client.hgetall(usuario_id)
      .then((_sesionUsuario: any) => {
        // this.Global.registrarLog(_sesionUsuario, {});
        if (_sesionUsuario != null) {
          return { error: false, payload: _sesionUsuario };
        } else {
          return { error: true, payload: null };
        }
      })
      .catch((err: any) => {
        throw { error: true, payload: err };
      });
    //console.log("sesion usuario antes de retornar, error = ", sesionUsuario.error);
    return sesionUsuario;
  }

  async generarObjParametrizacionUsuario(params: any, adicional = false) {
    var parametrizacion: any = {};

    //obtiene el rol del usuario por empresa
    const rol = await this.obtenerRolUsuarioPorEmpresa(params.empresa_id, params.usuario_id);
    //asignar el rol de usuario o retornar parametrizacion (a este punto, objeto vacío)
    //si da error, va a retornar la respuesta, que tendrá el detalle del error en su payload, sino, seguirá con los demás procesos
    //----- Se setea el valor de rol.usuario_id ya que la consulta por defecto lo trae en 1350
    if (rol.error) { return rol } else { rol.payload.usuario_id = params.usuario_id; parametrizacion.rol = rol.payload; };

    //obtiene los modulos del usuario
    const listarModulosUsuario = await this.listarModulosUsuario(rol.payload.id, params.empresa_id, params.usuario_id, params.modulos, adicional);
    //si da error, va a retornar la respuesta, que tendrá el detalle del error en su payload, sino, seguirá con los demás procesos
    if (listarModulosUsuario.error) { return listarModulosUsuario };

    //obtiene las opciones correspondientes de cada modulo
    const asignarOpcionesModulo = await this.asignarOpcionesModulo(listarModulosUsuario.payload, rol.payload.id, params.empresa_id, params.usuario_id, adicional);
    //si da error ...
    if (asignarOpcionesModulo.error) { return asignarOpcionesModulo };

    //obtiene las variables correspondientes a cada módulo
    const asignarVariablesModulo = await this.asignarVariablesModulo(asignarOpcionesModulo.payload);
    //si da error ...
    if (asignarVariablesModulo.error) { return asignarVariablesModulo; }

    //Seccion para obtener los tipo doc del usuaro para asi agrgegarlos en el listado de modulos y que asi sean validados en el front
    let idxModuloDocumentos = asignarVariablesModulo.payload.findIndex(item => item.modulo_id == this.MOD_DOCS_BODEGAS)
    if(idxModuloDocumentos >= 0){
        const obtenerTipoDocumento = await this.AuthenticationQuery.obtenerTiposDocumentoUsuario(params.usuario_id, params.empresa_id, params.centro_utilidad_id ,params.bodega_id);
        const tiposDoc = obtenerTipoDocumento.map(item => {
            return {
                "id":null,
                "nombre":item.tipo_doc_bodega_id,
                "alias":item.tipo_doc_bodega_id,
                "modulo_id":asignarVariablesModulo.payload[idxModuloDocumentos].modulo_id,
                "observacion":item.tipo_doc_bodega_id,
                "usuario_id":params.usuario_id,
                "estado":"1",
                "ruta":item.tipo_doc_bodega_id,
                "rol_id":asignarVariablesModulo.payload[idxModuloDocumentos].rol_id,
                "estado_opcion_rol":"1",
                "api": item.api
            };
        })
        asignarVariablesModulo.payload[idxModuloDocumentos].opciones = [...asignarVariablesModulo.payload[idxModuloDocumentos].opciones, ...tiposDoc];
    }

    parametrizacion.modulos = asignarVariablesModulo.payload;
    parametrizacion.modulosJson = this.serializarJson(parametrizacion.modulos);

    //obtiene los centros de utilidad basado en la empresa del usuario
    const obtenerCentrosUtilidadUsuario = await this.obtenerCentrosUtilidadUsuario(params.empresa_id, params.usuario_id, false, undefined, "");
    //si da error ...
    if (obtenerCentrosUtilidadUsuario.error) { return obtenerCentrosUtilidadUsuario };

    //asigna las bodegas del centro de utilidad
    const obtenerBodegasCentroUtilidadUsuario = await this.obtenerBodegasCentroUtilidadUsuario(params.empresa_id, params.usuario_id, obtenerCentrosUtilidadUsuario.payload);
    if (obtenerBodegasCentroUtilidadUsuario.error) { return obtenerBodegasCentroUtilidadUsuario } else { parametrizacion.centros_utilidad = obtenerBodegasCentroUtilidadUsuario.payload; };

    //retorna la parametrización
    return { error: false, payload: parametrizacion };
  };

  permisoConexionesMultiples(parametrizacion: any) {
    //verifica si el usuario está habilitado para tener multiples conexiones
    var opciones = parametrizacion.modulosJson.dashboard.opciones.sw_multiples_conexiones || false;
    return opciones;
  }

  async verificarCaducidadCuentaPassword(usuario: any) {
    console.log("************USUARIO ENVIADO A verificarCaducidadCuentaPassword**********", usuario)
    //verificar que el usuario està activo
    //la fecha de caducidad debe ser mayor a la fecha actual
    //la función de abajo devuelve la resta entre la fecha actual y la de caducidad (si aun està vigente, el resultado debe ser negativo)
    const fecha_caducidad_cuenta = usuario.fecha_caducidad_cuenta || Date.now();
    const timestampToMs = Date.parse(fecha_caducidad_cuenta);
    const tiempoRestanteCaducidadCuentaMs = this.Global.diferenciafechaActualMs(timestampToMs);

    if (usuario.activo == "1" && (usuario.fecha_caducidad_cuenta == null || tiempoRestanteCaducidadCuentaMs < 0)) {
      console.log("verificarCaducidadCuentaPassword 1")
      //cuenta activa y fecha de caducidad aun vigente
      //se procede a verificar fecha de caducidad de contraseña
      const fecha_caducidad_password = usuario.fecha_caducidad_contrasena || Date.now();
      const timestampToMsPass = Date.parse(fecha_caducidad_password);
      const tiempoRestanteCaducidadPasswordMs = this.Global.diferenciafechaActualMs(timestampToMsPass);
      if (usuario.caducidad_contrasena != "0" && tiempoRestanteCaducidadPasswordMs >= 0) {
        console.log("verificarCaducidadCuentaPassword 1.1")
        //la contraseña tiene caducidad y se encuentra caducada
        return { error: true, msg: `Su contraseña caducó el ${usuario.fecha_caducidad_contrasena}. Debe actualizar su contraseña.`, details: "" };
      }
    } else {
      console.log("verificarCaducidadCuentaPassword 2")
      //cuenta caducada o usuario inactivo, se envìa e error
      return { error: true, msg: "Su usuario ha caducado o se encuentra inactivo.", details: "" };
    }
    console.log("verificarCaducidadCuentaPassword 3")
    return { error: false, msg: null, details: "" };
    //EN CASO DE QUE EL USUARIO ESTÈ VIGENTE Y SU CONTRASEÑA TAMBIÈN, NO ES NECESARIO RETORNAR NADA, EL PROCESO SEGUIRÁ SIN INCONVENIENTES
    /***************/
    //algo a añadir al componente actualizar contraseña, es actualizar fecha_caducidad_contrasena si aplica
  }

  async permitirLogin(permisoConexionesMultiples: boolean, usuario_id: any) {
    console.log("entra en permitir login, es para ver sesiones multiples");
    //define si se loguea al usuario o no, dependiendo de su permiso de conexiones y las sesiones activas
    const obtenerSesionUsuario = await this.obtenerSesionUsuario(usuario_id);
    //no hay un usuario registrado, así que multiple o no, permite login
    if (obtenerSesionUsuario.error) { return true };
    const fechaUltimoLogin = obtenerSesionUsuario.payload.fecha_login;
    console.log("sigue, no es allí donde falla ---------------------------------");
    //tiempo transcurrido desde último login o petición (en segundos)
    const tiempoTranscurrido = (this.Global.diferenciafechaActualMs(fechaUltimoLogin)) / 1000;
    if (permisoConexionesMultiples) {
      //es usuario de sesión múltiple
      console.log("usuario de sesión múltiple");
      return true;
    } else {
      //es usuario de sesión única
      console.log("tiempo de expiración = ", this.token_expiration, " tiempo transcurrido = ", tiempoTranscurrido);
      if (tiempoTranscurrido > this.token_expiration) { return true } else { return false };
    }
  }

  async eliminarToken(token: string) {
    try {
      //obtener usuario id del token, para poder eliminar su hash
      const usuario_id = await this.verificarTokenCache(token);
      if (usuario_id.error) {
        const resultado = (usuario_id.status == 3)
          ? { error: true, payload: usuario_id.payload }
          : { error: false, status: 1, payload: "Su sesión ya habia caducado" }
        return resultado;
      };
      console.log("verificacion de token eliminado = ", usuario_id.payload);

      //eliminar token (retorna 0 si no lo elimino, 1 si lo elimino);
      const eliminaToken = await this.redis_client.del(token);
      console.log("respuesta de eliminar token: ", eliminaToken);
      const resultado = (eliminaToken == 1)
        ? { error: false, status: 2, payload: usuario_id.payload }
        : { error: false, status: 1, payload: "Su sesión ya habia caducado" }
      return resultado;
    } catch (err) {
      return { error: true, payload: err };
    }
    //Status de las respuestas:
    //error:false status: 1 (no se encontró el token ()ya se habia eliminado automaticamente)
    //error:false status: 2 (el token se elimino ms antes de que el comando pudiera eliminarlo)
    //error: true (ocurrio un error o al intentar obtener el token o al intentar eliminarlo)
  }

  async eliminarSesion(usuario_id: string) {
    // let trx = await this.AuthenticationQuery.knex.transaction()
    // glob.trx = trx
    //obtener sesion de usuario mediante su usuario_id
    const sesionUsuario = await this.obtenerSesionUsuario(usuario_id);
    if (sesionUsuario.error) { return { error: false, payload: "la sesión no fue encontrada" } };
    //obtener parametrizacion
    const parametrizacion = JSON.parse(sesionUsuario.payload.parametrizacion);
    //usuario de sesion multiple??
    const permisoConexionesMultiples = await this.permisoConexionesMultiples(parametrizacion);
    const fechaUltimoLogin = sesionUsuario.payload.fecha_login;
    const tiempoTranscurrido = (this.Global.diferenciafechaActualMs(fechaUltimoLogin)) / 1000;
    //verificar si el usuario es de sesion multiple, sino eliminar la sesion
    //si es de sesion multiple y el ultimo login que hizo es mayor al tiempo de caducidad del token,
    //es porque todos los tokens logueados con esa cuenta han expirado, por tanto puede borrar la sesion de usuario
    if (!permisoConexionesMultiples || (permisoConexionesMultiples && tiempoTranscurrido > this.token_expiration)) {
      //borrar hash de sesion de usuario
      // await this.AuthenticationQuery.closeSession(usuario_id, trx)
      await this.AuthenticationQuery.closeSession(usuario_id)
      
      // trx.commit()
      const eliminaSesion = await this.redis_client.del(usuario_id)
        .then((data: any) => {
          return { error: false, payload: "Logout exitoso. Sesión eliminada correctamente" };
        })
        .catch((err: any) => {
          return { error: true, payload: "Error al intentar eliminar sesión" };
        });
      return eliminaSesion;
    } else {
      //respuesta positiva, sin borrar sesion
      return { error: false, payload: "Logout exitoso. Sesion conservada para personas logueadas actualmente con este usuario" };
    }
    console.log("tiempo trascurrido ultimo login = ", tiempoTranscurrido);
    console.log("tiempo de expiracion de token = ", this.token_expiration);
    console.log("multiple usuario = ", permisoConexionesMultiples);
  }

  async cerrarSesiones(obj: any){
    // let trx = await this.AuthenticationQuery.knex.transaction()
    // glob.trx = trx
    
    // let result = await this.AuthenticationQuery.closeSession(obj[0].usuario_id, trx)
    let result = await this.AuthenticationQuery.closeSession(obj[0].usuario_id)

    // trx.commit()
    return result
  }

  /*async logout(token: string){
    const eliminarToken = await this.eliminarToken(token);
    console.log("valor de eliminar token: ", eliminarToken);

    if(eliminarToken.error){ return eliminarToken };
    if(eliminarToken.status == 1){ return eliminarToken };

    const usuario_id = eliminarToken.payload;
    console.log("este es el user_id traido en payload ", usuario_id);

    const eliminarSesion = await this.eliminarSesion(usuario_id);
    if(eliminarSesion.error){ return eliminarToken };
    //cuando elimine la sesión retorna
    return { error: false, payload:"logout exitoso" }
  }*/




  /* ******************************************** HELPERS SECUNDARIOS ***************************************************** */

  async asignarOpcionesModulo(modulos: any, rol_id: any, empresa_id: any, usuario_id: any, adicional = false) {
    let opcionesObtenidas = true;
    let error;
    //Itera en el array de modulos, asigna a cada modulo sus opciones o indica un error en la variable "opcionesObtenidas"
    var p_opcionesModulos = modulos.map(async (modulo: any) => {
        if(!opcionesObtenidas) return null;
        const opcionesModulo = await this.listarUsuarioModuloOpciones(modulo.modulo_id, rol_id, empresa_id, usuario_id, null, adicional);
        if (opcionesModulo.error) {
            opcionesObtenidas = false;
            error = opcionesModulo;
            //console.log('este es el error', error);
            return opcionesModulo;
        } else {
            modulo.opciones = opcionesModulo.payload;
            return modulo;
        }
    });
    //resuelve el array de promesas retornado por "p_opcionesModulos"
    var opcionesModulos = await Promise.all(p_opcionesModulos);
    //Define el objeto respuesta dependiendo del éxito de todas las transacciones
    const respuesta = (opcionesObtenidas)
      ? { error: false, payload: modulos }
      : error

    return respuesta;
  }

  async asignarVariablesModulo(modulos: any) {
    var variablesObtenidas = true;
    //Itera en el array de modulos, asigna a cada modulo sus variables o indica un error en la variable "variablesObtenidas"
    var p_variablesModulos = modulos.map(async (modulo: any) => {
      const variablesModulo = await this.listarVariablesPorModulo(modulo.modulo_id);
      if (variablesModulo.error) {
        variablesObtenidas = false;
        return "Error"
      } else {
        modulo.variables = variablesModulo.payload;
        // {
        //     id: 5,
        //     nombre: 'Documentos Facturación',
        //     valor: '{"03":[{"documentoId":792,"prefijo":"FED","class":"_btn-primary"}]}',
        //     observacion: 'prefijos de facturación disponibles por empresa',
        //     modulo_id: 41,
        //     estado: '1',
        //     fecha_creacion: 2024-01-29T18:09:02.000Z,
        //     fecha_modificacion: null,
        //     usuario_id_modifica: 1350
        //   }
        //VARIABLE AGRREGADAS FACTURACIÓN (FACTURACION)
        if(modulo.modulo_id == '43'){
            // console.log('modulo :::::::::', modulo);
            let variable = {...modulo.variables[0]};
            console.log('variable :::::', variable);
            let fndsHlp =  this.fndsHlp();
            // variable.nombre = 'Tipos Identificación';
            // variable.valor = await fndsHlp.pscsCtr().pscsHlp.tcrsCtl().tsHlp.tsQry.listarTiposTerceros();
            // modulo.variables.push({...variable});
            variable.nombre = 'Prefijos Facturación';
            variable.valor = await fndsHlp.fndsQry.listarPrefijosFacturas({empresaId: modulo.empresa_id, validar: false})
            modulo.variables.push({...variable});
            // console.log('modulo.variables :::::::::', modulo.variables);
        } 

        //VARIABLES DOCUEMTNOS BODEGA
        if(modulo.modulo_id == this.MOD_DOCS_BODEGAS){
            // console.log('modulo :::::::::', modulo);
            let variable = {...modulo.variables[0]};
            // variable.nombre = 'Tipos Identificación';
            // variable.valor = await fndsHlp.pscsCtr().pscsHlp.tcrsCtl().tsHlp.tsQry.listarTiposTerceros();
            // modulo.variables.push({...variable});
            variable.nombre = 'tiposIdPaciente';
            variable.valor = await this.gblQry().tiposIdPaciente();
            modulo.variables.push({...variable});
            // console.log('modulo.variables :::::::::', modulo.variables);
        } 

        modulo.variables = Object.fromEntries(modulo.variables.map(a => [a.nombre, a]));
        return modulo;
      }
    });
    //resuelve el array de promesas retornado por "p_variablesModulos"
    var variablesModulos = await Promise.all(p_variablesModulos);
    //Define el objeto respuesta dependiendo del éxito de todas las transacciones
    const respuesta = (variablesObtenidas)
      ? { error: false, payload: modulos }
      : { error: true, payload: "Error al obtener las variables de usuario" }

    return respuesta;
  }

  async obtenerBodegasCentroUtilidadUsuario(empresa_id: any, usuario_id: any, centros: any) {
    var bodegasObtenidas = true;
    //Itera en el array de centros, asigna a cada centro sus bodegas o indica un error en la variable "bodegasObtenidas"
    var p_bodegasCentro = centros.map(async (centro: any) => {
      const bodegasCentro = await this.obtenerBodegasUsuario(centro.empresa_id, usuario_id, centro.centro_utilidad_id, empresa_id);
      if (bodegasCentro.error) {
        bodegasObtenidas = false;
        return "Error"
      } else {
        centro.bodegas = bodegasCentro.payload;
        return centro;
      }
    });
    //resuelve el array de promesas retornado por "p_bodegasCentro"
    var bodegasCentro = await Promise.all(p_bodegasCentro);
    //Define el objeto respuesta dependiendo del éxito de todas las transacciones
    const respuesta = (bodegasObtenidas)
      ? { error: false, payload: centros }
      : { error: true, payload: "Error al obtener las bodegas de los centros de utilidad" }

    return respuesta;
  }

  /* ********************************************************* */
  async cambiarPassword(obj: any) {
    //antes de cambiar password, deben obtenerse los datos de usuario, para poder realizar la actualización de su nueva fecha de caducidad si esta aplica
    try {
      const resultadoObtenerUsuarioPorUsuario = await this.AuthenticationQuery.obtenerUsuarioPorUsuario(obj.userName);
      if(resultadoObtenerUsuarioPorUsuario.error){ throw resultadoObtenerUsuarioPorUsuario };
      //Verifica si es necesario actualizar la fecha de caducidad de la contraseña y si es el caso, genera el query necesario para hacer dicha actualización
      if (resultadoObtenerUsuarioPorUsuario.rows[0].caducidad_contrasena > 0) {
        //Obtiene FechaActual, Le suma los dìas de caducidad, Nueva fecha de caducidad en formato TSWTZ
        const dateNow = new Date();
        const datePlusDays = this.Global.addDays(dateNow, resultadoObtenerUsuarioPorUsuario.rows[0].caducidad_contrasena);
        const nuevaFechaCaducidadPass = this.Global.fechaFormatoTSWTZ(true, datePlusDays);
        //Se añade el sql para actualizar la fecha de caducidad de contraseña como una propiedad màs al objeto enviado al modelo
        obj.sqlUpdateCaducidadPassword = `, fecha_caducidad_contrasena = '${nuevaFechaCaducidadPass}' `;
      }
    } catch(err){
      return err;
    }
    //se procede a cambiar la contraseña
    const resultado = await this.AuthenticationQuery.cambiarPassword(obj)
      .then(function (resultado: any) {
        if (resultado.rows.length > 0) {
          return { error: false, payload: resultado.rows[0] }
        } else {
          throw "Error al cambiar contraseña"
        }
      })
      .catch(function (err: any) {
        return { error: true, payload: err };
      });
    return resultado;
  }

  async obtenerUsuarioPorUsuario(usuario: any) {
    console.log("entra en obtenerUsuarioPorUsuario")
    const _this = this;
    const resultado = await this.AuthenticationQuery.obtenerUsuarioPorUsuario(usuario)
      .then(function (resultado: any) {
        if (resultado.rows.length > 0) {
          //se verifica primero si el usuario está activo. Esta funciòn se usa para enviar la clave temporal o para hacer loguin o para cambiar contraseña
          //la función de abajo devuelve la resta entre la fecha actual y la de caducidad (si aun està vigente, el resultado debe ser negativo)
          const fecha_caducidad_cuenta = resultado.rows[0].fecha_caducidad_cuenta || Date.now();
          console.log("resultado.rows[0].fecha_caducidad_cuenta: ", resultado.rows[0].fecha_caducidad_cuenta, "fecha actual: ", Date.now(), "fecha_caducidad_cuenta: ", fecha_caducidad_cuenta);
          const timestampToMs = Date.parse(fecha_caducidad_cuenta);
          console.log("timestampToMs: ", timestampToMs);
          const tiempoRestanteCaducidadCuentaMs = _this.Global.diferenciafechaActualMs(timestampToMs);
          console.log("tiempoRestanteCaducidadCuentaMs: ", tiempoRestanteCaducidadCuentaMs);
          if (resultado.rows[0].activo == '1' && (resultado.rows[0].fecha_caducidad_cuenta == null || tiempoRestanteCaducidadCuentaMs < 0)) {
            //envìa la info del usuario porque aun es vigente
            return { error: false, payload: resultado.rows[0] }
          }
          const errorMessage = "Su usuario ha caducado o se encuentra inactivo.";
          return { error: true, payload: errorMessage, msg: errorMessage, details: "" };

        } else {
          throw "Error al obtener el usuario"
        }
      })
      .catch(function (err: any) {
        return { error: true, payload: err };
      });
    return resultado;
  }

  async obtenerRolUsuarioPorEmpresa(empresa_id: any, usuario_id: any) {
    const resultado = await this.AuthenticationQuery.obtenerRolUsuarioPorEmpresa(empresa_id, usuario_id)
      .then(function (resultado: any) {
        if (resultado.rows.length > 0 && !!(resultado.rows[0].id)) {
          return { error: false, payload: resultado.rows[0] }
        } else {
          throw "Error al obtener el rol del usuario"
        }
      })
      .catch(function (err: any) {
        return { error: true, payload: err };
      });
    return resultado;
  }

  async listarModulosUsuario(rol_id: any, empresa_id: any, login_id: any, aliasModulos: any, adicional = false/*, query: any*/) {
    console.log('Adicional 3', adicional);
    const resultado = await this.AuthenticationQuery.listarModulosUsuario(rol_id, empresa_id, login_id, aliasModulos, adicional)
      .then(function (resultado: any) {
        return { error: false, payload: resultado.rows };
      })
      .catch(function (err: any) {
        return { error: true, payload: err };
      });
    return resultado;
  }


  async validarModuloUsuario(usuario_id: any, empresa_id: any, modulo_id) {
    const resultado = await this.AuthenticationQuery.listarModulosUsuario(usuario_id, usuario_id, usuario_id, usuario_id)
      .then(function (resultado: any) {
        return { error: false, payload: resultado.rows };
      })
      .catch(function (err: any) {
        return { error: true, payload: err };
      });
    return resultado;
  }

  async listarUsuarioModuloOpciones(modulo_id: any, rol_id: any, empresa_id: any, usuario_id: any, opcion_id: any, adicional = false) {
    const resultado = await this.AuthenticationQuery.listarUsuarioModuloOpciones(modulo_id, rol_id, empresa_id, usuario_id, opcion_id, adicional)
      .then(function (resultado: any) {
        return { error: false, payload: resultado.rows };
      })
      .catch(function (err: any) {
        return { error: true, payload: err };
      });
    return resultado;
  }

  async listarVariablesPorModulo(modulo_id: any) {
    const resultado = await this.AuthenticationQuery.listarVariablesPorModulo(modulo_id)
      .then(function (resultado: any) {
        return { error: false, payload: resultado.rows };
      })
      .catch(function (err: any) {
        return { error: true, payload: err };
      });
    return resultado;
  }

  async obtenerCentrosUtilidadUsuario(empresa_id: any, login_id: any, todosCentrosExistentes: any, pagina: any, termino: any) {
    const resultado = await this.AuthenticationQuery.obtenerCentrosUtilidadUsuario(empresa_id, login_id, todosCentrosExistentes, pagina, termino)
      .then(function (resultado: any) {
        return { error: false, payload: resultado.rows };
      })
      .catch(function (err: any) {
        return { error: true, payload: err };
      });
    return resultado;
  }

  async obtenerCentrosUtilidadUsuarioEmpresa(empresa_id: any, login_id: any) {
    const resultado = await this.AuthenticationQuery.obtenerCentrosUtilidadUsuarioEmpresa(empresa_id, login_id)
      .then(function (resultado: any) {
        return { error: false, payload: resultado.rows };
      })
      .catch(function (err: any) {
        return { error: true, payload: err };
      });
    return resultado;
  }

  async obtenerBodegasUsuario(empresa_id: any, login_id: any, centro_utilidad_id: any, empresa_id_perfil: any) {
    const resultado = await this.AuthenticationQuery.obtenerBodegasUsuario(empresa_id, login_id, centro_utilidad_id, empresa_id_perfil)
      .then(function (resultado: any) {
        return { error: false, payload: resultado.rows };
      })
      .catch(function (err: any) {
        return { error: true, payload: err };
      });
    return resultado;
  }

  async obtenerEmpresasUsuario(usuario_id: any) {
    const resultado = await this.AuthenticationQuery.obtenerEmpresasUsuario(usuario_id)
      .then(resultado => {
        if (resultado.rows.length > 0) {
          return { error: false, payload: resultado.rows };
        } else {
          throw "Error al obtener las empresas del usuario";
        }
      })
      .catch(err => {
        return { error: true, payload: err };
      })
    return resultado;
  }

  async obtenerCentrosUtilidadEmpresa(empresa_id: any) {
    const resultado = await this.AuthenticationQuery.obtenerCentrosUtilidadEmpresa(empresa_id)
      .then(resultado => {
        if (resultado.rows.length > 0) {
          return { error: false, payload: resultado.rows };
        } else {
          throw "Error al obtener los centros de utilidad por empresa";
        }
      })
      .catch(err => {
        return { error: true, payload: err };
      })
    return resultado;
  }

  async obtenerBodegasEmpresaCentroUtilidad(empresa_id: any, centro_utilidad_id: any, login_id: any, empresa_id_perfil: any) {
    const resultado = await this.AuthenticationQuery.obtenerBodegasEmpresaCentroUtilidad(empresa_id, centro_utilidad_id, login_id, empresa_id_perfil)
      .then(resultado => {
        if (resultado.rows.length > 0) {
          return { error: false, payload: resultado.rows };
        } else {
          throw "Error al obtener las bodegas por empresa y centro de utilidad";
        }
      })
      .catch(err => {
        return { error: true, payload: err };
      })
    return resultado;
  }

  /* ************************** */
  /**
        * Descripcion: con el array array de modulos, serializa los modulos en un objeto
        * @param {[]any} modulos : Un arreglo con los modulos del usuario
        * @returns {obj} el objeto serializado
    */
  serializarJson(modulos: any) {
    var _modulos: any = {};
    for (var i in modulos) {
      var modulo = modulos[i];
      _modulos[modulo.alias] = {
        "modulo_id": modulo.modulo_id
      };
      _modulos[modulo.alias]['opciones'] = {};
      //Opciones del modulo
      for (var ii in modulo.opciones) {
        var opcion = modulo.opciones[ii];
        _modulos[modulo.alias]["opciones"][opcion.alias] = Boolean(parseInt(opcion.estado_opcion_rol));
      }
    }
    return _modulos;
  }

    /**
        * Descripcion: con el array array de modulos, guarda las rutas (de los modulos que tengan) en un objeto
        * @param {[]any} modulos : Un arreglo con los modulos del usuario
        * @returns {obj} un objeto con las rutas como  key y la empresa como valor
    */
    serializarJsonRutas(modulos: any) {
        var _modulos: any = {};
        for (var i in modulos) {
        var modulo = modulos[i];
            if(modulo.api)
                modulo.api.split(',').forEach((api) => _modulos[`${modulo.url}${api}`] = modulo.empresa_id);
                //Opciones del modulo

            for (var ii in modulo.opciones) {
                var opcion = modulo.opciones[ii];
                if(Boolean(parseInt(opcion.estado_opcion_rol)) && opcion.api)
                    opcion.api.split(',').forEach((api) => _modulos[`${modulo.url}${api}`] = modulo.empresa_id);

            }
        }
        return _modulos;
    }


  generarCodigoAleatorio() {
    //Genera un código aleatorio de 6 dígitos
    return Math.floor(100000 + Math.random() * 900000);
  }

}

export default AuthenticationHelper;
