import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';

import Settings from '../../lib/Settings';
import Constants from '../../lib/Constants';

class Query {

    Error: Error;
    Settings: any;
    Constants: any;
    Global: Global;
    knex: any = knex;

    constructor() {
        this.Error = new Error();
        this.Settings = Settings;
        this.Constants = Constants;
        this.Global = new Global();
    }

    async verifyCredentials(obj: any, verificarPass = true, admin: any = false) {
        /*const query = await knex.select()
            .from('system_usuarios')
            .where({ usuario: obj.userName, passwd: obj.password });*/
            //console.log("la password del modelo: ");
            //console.log(obj.password);
        console.log("MODELO verifyCredentials ",verificarPass);
        var sqlAux = "";
        var pass = "";
        if(admin){
            sqlAux = " and sw_admin = '1'";
        }
        //si se envia verificar password en false, no la verifica en el usuario (esto se usa al loguearse por contraseña temporal, que ya en este punto se ha validado en el redis)
        if(verificarPass){
            pass = "and a.passwd = :2"
        }
        const sql = "SELECT a.*, b.empresa_id FROM system_usuarios as a \
                      INNER JOIN login_empresas as b on b.login_id = a.usuario_id and b.predeterminado = '1'\
                      where a.usuario = :1 " + pass + " and a.activo='1' " + sqlAux;
        const query = await knex.raw(sql, {1:obj.userName, 2:obj.password});
        //console.log(knex.select(knex.raw(sql, {1:obj.userName, 2:obj.password})).toString());

        return query;
    }



    async obtenerUsuarioPorUsuario(usuario: any){
        console.log("MODELO obtenerUsuarioPorUsuario");
        var sql = "SELECT a.* FROM system_usuarios as a WHERE a.usuario = :1";
        const query = await knex.raw(sql, { 1:usuario })
        //console.log("el queryyyyyyyyyyyyyyyyyyyyyyyyyyyyyy", query);
        return query;
    }

    async obtenerRolUsuarioPorEmpresa(empresa_id: any, usuario_id: any) {
        var sql = "SELECT b. *, a.id as login_empresa_id, a.empresa_id, c.usuario as username, c.email, c.nombre FROM login_empresas a\
                   INNER JOIN roles b ON a.rol_id = b.id \
                   INNER JOIN system_usuarios as c ON c.usuario_id = :2\
                   WHERE a.empresa_id = :1 AND a.login_id = :2";
        const query = await knex.raw(sql, {1:empresa_id, 2:usuario_id})

        return query;
    };

    async listarModulosUsuario(rol_id: any, empresa_id: any, login_id: any, aliasModulos: any, adicional = false) {
        let sqlAux = "";
        let sqlAdc = "";

        if(aliasModulos.length > 0){
            aliasModulos  = "'" + aliasModulos.join("','") + "'";
            sqlAux = " AND c.alias IN (" + aliasModulos + ")";
        }
        if(adicional)
            sqlAdc = `,(select STRING_AGG(ruta, ',') from rutas_api ra where ra.modulo_id = b.modulo_id) as api`;

        var sql = ` SELECT a.*, c.parent, b.modulo_id, b.estado as estado_modulo_usuario, c.nombre, c.state, c.url, c.icon, c.carpeta_raiz, c.alias, a.empresa_id,
                    b.id as login_modulos_empresas_id,rutas_adicionales ,
                    CASE WHEN COALESCE(( SELECT bb.id FROM modulos aa
                                         INNER join modulos bb on aa.id = bb.parent
                                         WHERE aa.id = b.modulo_id limit 1 ), 0) > 0 THEN '1' ELSE '0' END as es_padre
                                         ${sqlAdc}
                    FROM login_empresas a
                    INNER JOIN login_modulos_empresas b ON b.login_empresas_id = a.id
                    INNER JOIN modulos c ON b.modulo_id = c.id and (c.estado = '1' OR c.estado = '3')
                    WHERE a.rol_id = :1 AND a.empresa_id = :2 AND a.login_id = :3 and (c.app_token is null or c.app_token = 'dusoft-web') ${sqlAux}  ORDER BY id`;
        const query = knex.raw(sql, {1:rol_id, 2:empresa_id, 3:login_id});
        console.log('query *************************************************', this.Global.sql(query));
        return  await query;
    };


    async validarModuloUsuario(rol_id: any, empresa_id: any, login_id: any, aliasModulos: any) {
        var sqlAux = "";

        if(aliasModulos.length > 0){
            aliasModulos  = "'" + aliasModulos.join("','") + "'";
            sqlAux = " AND c.alias IN (" + aliasModulos + ")";
        }
        var sql = " SELECT a.*, c.parent, b.modulo_id, b.estado as estado_modulo_usuario, c.nombre, c.state, c.url, c.icon, c.carpeta_raiz, c.alias,\
                    b.id as login_modulos_empresas_id,\
                    CASE WHEN COALESCE(( SELECT bb.id FROM modulos aa\
                                         INNER join modulos bb on aa.id = bb.parent\
                                         WHERE aa.id = b.modulo_id limit 1 ), 0) > 0 THEN '1' ELSE '0' END as es_padre\
                    FROM login_empresas a\
            INNER JOIN login_modulos_empresas b ON b.login_empresas_id = a.id\
                    INNER JOIN modulos c ON b.modulo_id = c.id and (c.estado = '1' OR c.estado = '3')\
                    WHERE a.rol_id = :1 AND a.empresa_id = :2 AND a.login_id = :3 and (c.app_token is null or c.app_token = 'dusoft-web') "+sqlAux+"  ORDER BY id";
        const query = await knex.raw(sql, {1:rol_id, 2:empresa_id, 3:login_id});

        return query;
    };

    async listarUsuarioModuloOpciones(modulo_id: any, rol_id: any, empresa_id: any, usuario_id: any, opcion_id: any, adicional = false) {
        let sqlAux = "";
        let sqlAdc = "";

        if(opcion_id && opcion_id !== "")
            sqlAux = " and a.id = "+opcion_id;
        if(adicional)
            sqlAdc = `,(select STRING_AGG(ruta, ',') from rutas_api ra where ra.modulo_opcion_id = a.id) as api`;

        var sql = "SELECT a.*, b.rol_id, b.rol_opcion_id, b.estado_opcion_rol"+sqlAdc+" FROM modulos_opciones as a\
                LEFT JOIN (\
                        SELECT cc.id as rol_opcion_id, bb.modulo_id, cc.modulos_opcion_id, cc.estado as estado_opcion_rol, aa.rol_id FROM login_empresas as aa\
                        INNER JOIN login_modulos_empresas bb ON aa.id = bb.login_empresas_id AND bb.modulo_id = :1 \
                        INNER JOIN login_modulos_opciones cc ON cc.	login_modulos_empresa_id = bb.id\
                        WHERE aa.empresa_id = :3   AND aa.rol_id = :2 AND aa.login_id = :4 \
                ) as b ON b.modulo_id = a.modulo_id AND b.modulos_opcion_id = a.id\
                WHERE a.modulo_id =  :1 "+sqlAux+" ORDER BY a.id DESC";
        const query =  knex.raw(sql, {1:modulo_id, 2:rol_id, 3:empresa_id, 4:usuario_id});
        if(modulo_id == 9){
            console.log('MODULOSSSSSSSSSSSSSSSSSS ::::::::::::::::::::::::::');
            console.log('MODULOSSSSSSSSSSSSSSSSSS ::::::::::::::::::::::::::' , this.Global.sql(query));

        }
        let result = await query;
        return result;
    };

    async listarVariablesPorModulo(modulo_id: any) {
        var sql = "SELECT * FROM modulos_variables  a\
                WHERE a.modulo_id =  :1 ORDER BY a.id";
        const query = await knex.raw(sql, {1:modulo_id})

        return query;
    };

    async obtenerCentrosUtilidadUsuario(empresa_id: any, login_id: any, todosCentrosExistentes: any, pagina: any, termino: any) {
        var parametros = {};
        var query;
        if(todosCentrosExistentes){
            var sql =  " a.centro_utilidad AS centro_utilidad_id, a.descripcion, COALESCE(b.seleccionado_usuario, '0') AS seleccionado_usuario, a.empresa_id, c.razon_social AS nombre_empresa\
                        FROM centros_utilidad a \
                        LEFT JOIN (\
                            SELECT bb.estado AS seleccionado_usuario, bb.centro_utilidad_id, bb.empresa_id FROM login_empresas AS aa\
                            INNER JOIN login_centros_utilidad_bodega bb ON bb.login_empresa_id = aa.id\
                            WHERE aa.login_id = :2 AND aa.estado = '1' AND aa.empresa_id = :1 GROUP BY 1,2,3\
                        ) AS b ON b.centro_utilidad_id = a.centro_utilidad AND a.empresa_id = b.empresa_id\
                        INNER JOIN empresas c ON a.empresa_id = c.empresa_id\
                        WHERE  a.descripcion "+this.Constants.db.LIKE+" :3";
            parametros = {1:empresa_id, 2:login_id, 3:"%"+termino+"%"};
            query = await knex.select(knex.raw(sql, parametros)).limit(this.Settings.limit).offset((pagina - 1) * this.Settings.limit);
        } else {
            // Se comenta la empresa ya que por alguna razon hace que no salgan los de FD
            var sql = " SELECT bb.estado AS seleccionado_usuario, bb.centro_utilidad_id, bb.empresa_id, cc.razon_social AS nombre_empresa, dd.descripcion FROM login_empresas AS aa\
                    INNER JOIN login_centros_utilidad_bodega bb ON bb.login_empresa_id = aa.id\
                    INNER JOIN empresas cc ON bb.empresa_id = cc.empresa_id\
                    INNER JOIN centros_utilidad dd ON bb.centro_utilidad_id = dd.centro_utilidad and dd.empresa_id = bb.empresa_id\
                    WHERE aa.login_id = :2 AND aa.estado = '1' GROUP BY 1,2,3,4,5";
            parametros = { 1: empresa_id, 2: login_id };
            query = await knex.raw(sql, parametros);

        }
        // crear el settings
        return query;
    };

    async obtenerCentrosUtilidadUsuarioEmpresa(empresa_id: any, login_id: any) {
        var parametros = {};
        var query;

        var sql = " SELECT bb.estado AS seleccionado_usuario, bb.centro_utilidad_id, bb.empresa_id, cc.razon_social AS nombre_empresa, dd.descripcion FROM login_empresas AS aa\
                    INNER JOIN login_centros_utilidad_bodega bb ON bb.login_empresa_id = aa.id\
                    INNER JOIN empresas cc ON bb.empresa_id = cc.empresa_id\
                    INNER JOIN centros_utilidad dd ON bb.centro_utilidad_id = dd.centro_utilidad and dd.empresa_id = bb.empresa_id\
                    WHERE aa.login_id = :2 AND aa.estado = '1' and bb.empresa_id = :1 GROUP BY 1,2,3,4,5";
        parametros = { 1: empresa_id, 2: login_id };
        query = await knex.raw(sql, parametros);
        return query;
    }

    async obtenerBodegasUsuario(empresa_id: any, login_id: any, centro_utilidad_id: any, empresa_id_perfil: any) {
        var sql =  "SELECT a.centro_utilidad AS centro_utilidad_id, a.descripcion, a.bodega AS bodega_id, COALESCE(b.seleccionado_usuario, '0') AS seleccionado_usuario\
                    FROM bodegas a\
                    LEFT JOIN (\
                        SELECT bb.estado AS seleccionado_usuario, bb.centro_utilidad_id, bb.bodega_id FROM login_empresas AS aa\
                        INNER JOIN login_centros_utilidad_bodega bb ON bb.login_empresa_id = aa.id\
                        WHERE aa.login_id = :1 GROUP BY 1,2, 3\
                    ) AS b ON b.centro_utilidad_id = a.centro_utilidad AND a.bodega = b.bodega_id\
                    WHERE a.centro_utilidad = :2 AND a.empresa_id = :3";

        const query = await knex.raw(sql, {1:login_id, 2:centro_utilidad_id, 3:empresa_id, 4:empresa_id_perfil})
        return query;
    };

    async obtenerEmpresasUsuario(usuario_id: any) {
        var sql = "SELECT DISTINCT b.empresa_id, b.razon_social, b.razon_social as descripcion, b.sw_tipo_empresa, b.direccion, b.telefonos \
                FROM login_empresas a \
                INNER JOIN empresas b ON b.empresa_id = a.empresa_id\
                    WHERE a.login_id = :1  AND a.estado= '1'";
        const query = await knex.raw(sql,{1:usuario_id});
        console.log('obtenerEmpresasUsuario :::::::::', query.toString());
        return query;
    };

    async obtenerEmpresas() {
        var sql = " SELECT DISTINCT b.empresa_id, b.razon_social, b.razon_social as descripcion, b.sw_tipo_empresa, b.direccion, b.telefonos \
                    FROM empresas b\
                    WHERE b.sw_activa= '1'";
        const query = knex.raw(sql);
        console.log('obtenerEmpresas :::::::::', query.toString());
        let result = await this.Global.builderSelectResponse(query);
        return this.Global.checkQueryAll(result);
    };

    async obtenerCentrosUtilidadEmpresa(empresaId : any) {
        console.log("empresa_id ingresado es : ", empresaId);
        var sql = "SELECT centro_utilidad as centro_utilidad_id, descripcion, sw_topes FROM centros_utilidad WHERE  empresa_id = :1; ";
        const query = await knex.raw(sql, {1: empresaId});
        return query;
    };

    async obtenerBodegasCentrosUtilidadEmpresa(empresaId : any, centroUtilidadId) {
        console.log("empresa_id ingresado es : ", empresaId);
        var sql = ` select empresa_id, centro_utilidad as centro_utilidad_id, bodega as bodega_id, descripcion
                    from bodegas b
                    where empresa_id  = :1 and centro_utilidad = :2; `;
        const query = knex.raw(sql, {1: empresaId, 2: centroUtilidadId});
        let result = await this.Global.builderSelectResponse(query);
        return this.Global.checkQueryAll(result);
    };

    async obtenerBodegasEmpresaCentroUtilidad(empresa_id : any, centro_utilidad_id : any, login_id : any, empresa_id_perfil : any){

        var sql = "SELECT a.centro_utilidad AS centro_utilidad_id, a.descripcion, a.bodega AS bodega_id, COALESCE(b.seleccionado_usuario, '0') AS seleccionado_usuario, departamento\
                FROM bodegas a\
                LEFT JOIN (\
                    SELECT bb.estado AS seleccionado_usuario, bb.empresa_id, bb.centro_utilidad_id, bb.bodega_id FROM login_empresas AS aa\
                    INNER JOIN login_centros_utilidad_bodega bb ON bb.login_empresa_id = aa.id\
                    WHERE aa.login_id = :1 GROUP BY 1,2,3,4\
                ) AS b ON b.centro_utilidad_id = a.centro_utilidad AND a.bodega = b.bodega_id AND a.empresa_id = b.empresa_id\
                WHERE a.centro_utilidad = :2 AND a.empresa_id = :3 AND a.estado = :5 and b.seleccionado_usuario = '1'";

        const query = await knex.raw(sql, { 1: login_id, 2: centro_utilidad_id, 3: empresa_id, 4: empresa_id_perfil, 5: '1' });

        // console.log("obtenerBodegasUsuario -------------- ", sql);
        // console.log("obtenerBodegasEmpresaCentroUtilidad Query ---------------------------------- ", this.Global.sql(query));
        return query;
    };

    async cambiarPassword(obj: any){
        var sql = `UPDATE system_usuarios as a SET passwd = :1${(obj.sqlUpdateCaducidadPassword)?obj.sqlUpdateCaducidadPassword:""} WHERE a.usuario = :2 RETURNING a.usuario`;
        var query = await knex.raw(sql, {1:obj.passNueva, 2:obj.userName});
        return query;
    }

    /**
        * +Descripcion: consulta del listado de empresas (o bodegas) que son las permitidas para pedidos multiple
        * @param {obj} {}any : {sw_modulo: '0-modulo farmacia 1-modulo cliente'}
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarBodegasPedidos(swModulo = '0'){
        let estado = '1';
        let columnas = [
            "a.empresa_id",
            "a.centro_utilidad as centro_utilidad_id",
            "a.bodega as bodega_id",
            "a.orden",
            "a.tercero_id",
            "a.codigo_unidad_negocio",
            "a.codigo_proveedor_id",
            "a.bodegas_doc_id"
        ];
        let query =  knex.column(columnas).
            from("bodegas_pedidos as a").
            where("a.estado", estado).
            andWhere("a.sw_modulo", swModulo).
            orderByRaw("orden");
        let result =  await this.Global.builderSelectResponse(query);
        return this.Global.checkQueryAll(result, 'No hay bodegas pedidos parametrizados');
    }


    async obtenerTiposDocumentoUsuario(usuarioId: number, empresaId: number, centroUtilidadId: number, bodegaId: number){
        let obj = {};
        let sql = `
            select distinct
            d.inv_tipo_movimiento as tipo_movimiento,
            c.tipo_doc_general_id as tipo_doc_bodega_id,
            d.descripcion as tipo_clase_documento,
            (select STRING_AGG('/' || ra.tipo_doc_general_id || ruta, ',') from rutas_api ra where ra.tipo_doc_general_id = c.tipo_doc_general_id) as api
            from inv_bodegas_userpermisos a
            inner join documentos c on a.documento_id = c.documento_id and a.empresa_id = c.empresa_id
            inner join tipos_doc_generales d on c.tipo_doc_general_id = d.tipo_doc_general_id
            where a.usuario_id = :1 and a.empresa_id  = :2 `;
        if(centroUtilidadId && bodegaId){
            sql += `and a.centro_utilidad = :3 and a.bodega= :4`;
            obj = {1: usuarioId, 2: empresaId ,3: centroUtilidadId, 4: bodegaId};
        } else
            obj = {1: usuarioId, 2: empresaId}

        let query = knex.raw(sql, obj);
        let result = await this.Global.builderSelectResponse(query ,true);
        return this.Global.checkQueryAll(result);

    }

    async obtenerConexionesActivas(params: any){
        let query = knex.columns(['a.usuario_id', 'a.token', knex.raw("to_char(a.fecha_registro, 'DD-MM-YYYY HH12:MI:SS AM') AS fecha_registro"), 'a.device']).from("system_usuarios_sesiones as a").
            innerJoin("system_usuarios as b", "a.usuario_id", "b.usuario_id").
            innerJoin("aplicaciones as c", "a.id_aplicacion", "c.id").
            groupBy("a.usuario_id", "a.token", "a.fecha_registro", "a.device").where("b.usuario", params.usuario).
            andWhere("c.token", params.appId).
            orderBy("a.fecha_registro", "desc")

        // console.log("consultarProductosValidados Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Global.builderSelectResponse(query , true);
        return this.Global.checkQueryAll(result);
    }

    async login(usuario, contrasenia, admin){
        var sqlAux = "";

        if(admin){
            sqlAux = " and sw_admin = '1'";
        }

        var sql = "select a.*, b.empresa_id, \
                    (now()::date - a.fecha_mod_password::date > (select valor from system_modulos_variables where variable = 'caducidad_contrasena')::int) as pass_vencido\
                    from system_usuarios as a \
                inner join login_empresas as b on b.login_id = a.usuario_id and b.predeterminado = '1'\
                where a.usuario = :1 and a.passwd= md5( :2 ) and a.activo='1' "+sqlAux;

        let query = knex.raw(sql, {1:usuario, 2:contrasenia})
        console.log("login Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Global.builderSelectResponse(query , true);
        return this.Global.checkQueryAll(result);
    }

    async loginPropio(usuario){
        var sqlAux = "";

        var sql = "select a.*, b.empresa_id, \
                    (now()::date - a.fecha_mod_password::date > (select valor from system_modulos_variables where variable = 'caducidad_contrasena')::int) as pass_vencido\
                    from system_usuarios as a \
                inner join login_empresas as b on b.login_id = a.usuario_id and b.predeterminado = '1'\
                where a.usuario_id = :1 and a.activo='1' "+sqlAux;

        let query = knex.raw(sql, {1:usuario})
        console.log("login Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Global.builderSelectResponse(query , true);
        return this.Global.checkQueryAll(result);
    }

    async set(sesion_usuario: any, transaccion = null){
        let appId

        let query = knex.columns(["id", "token"]).
            from("aplicaciones").
            where("token", sesion_usuario.appId)

        let result = await this.Global.builderSelectResponse(query , true);
        // console.log("set aplicaciones Query ---------------------------------- ", this.Glb.sql(query));
        appId = (result.payload.length) > 0 ? result.payload[0].id : 1;

        // var sql1 = "select * from system_usuarios_sesiones where usuario_id = :1 and token = :2 ;";
        var sql1 = "select * from system_usuarios_sesiones where usuario_id = :1";

        let query1 = knex.raw(sql1, {1:sesion_usuario.usuario_id, 2:sesion_usuario.auth_token});
        let result1 = await this.Global.builderSelectResponse(query1 , true);
        // console.log("set system_usuarios_sesiones Query ---------------------------------- ", this.Glb.sql(query));

        if (result1.payload.length <= 1) {
            let sql = "INSERT INTO system_usuarios_sesiones (usuario_id, socket_id, token, device, id_aplicacion,fecha_inicio) values ( :1, :2, :3, :4, :5 ,now());";
            let query2 = knex.raw(sql, {
                1:sesion_usuario.usuario_id,
                2:sesion_usuario.socket_id || "",
                3:sesion_usuario.auth_token,
                4:sesion_usuario.device,
                5:appId
            });
            if (transaccion)
                query2.transacting(transaccion)
            let result2 = await this.Global.builderSelectResponse(query2, true, transaccion)
            // console.log("set insert system_usuarios_sesiones Query ---------------------------------- ", this.Glb.sql(query));
            await this.Global.checkQueryAll(result2, 'Se ha presentado un error al insertar el login del usuario', null, null, transaccion)
            return sesion_usuario
        }else{
            // var sql2 = "update system_usuarios_sesiones set socket_id =:1 where usuario_id = :2 and token = :3 ;";
            let sql2 = "update system_usuarios_sesiones set socket_id =:1 where usuario_id = :2 ;";
            let query3 = knex.raw(sql2, {
                1:sesion_usuario.socket_id || "",
                2:sesion_usuario.usuario_id,
                3:sesion_usuario.auth_token
            });
            if (transaccion)
                query3.transacting(transaccion)
            let result3 = await this.Global.builderSelectResponse(query3, true, transaccion)
            // console.log("set update system_usuarios_sesiones Query ---------------------------------- ", this.Glb.sql(query));
            console.log("set update system_usuarios_sesiones Query ---------------------------------- ", result3);
            await this.Global.checkQueryAll(result3)
            return sesion_usuario
        }
    }

    async guardarRegistroConexion(usuario: any, transaccion = null){
        let query = knex("usuarios_auditoria_conexion").insert(
            {
                usuario_id : usuario.usuario_id,
                ip : usuario.ip,
                app : "dusoft-web (v3)"
            })
        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Global.builderSelectResponse(query, true, transaccion)
        // console.log("__ingresar_detalle_documento_verificacion Query ---------------------------------- ", this.Glb.sql(query));
        return await this.Global.checkQueryAll(result, 'Se ha presentado un error al insertar el login del usuario', null, null, transaccion)

    }

    async isAuthenticated(usuario_id, token){
        let sql = ` select a.*, su.festivos from system_usuarios_sesiones a
            inner join system_usuarios su on su.usuario_id = a.usuario_id
            where a.usuario_id = :1 and token = :2 ;`;

        let query = knex.raw(sql, {1:usuario_id, 2:token})
        // console.log("isAuthenticated Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Global.builderSelectResponse(query , true);
        return this.Global.checkQueryAll(result);
    }

    async updateTokenUser(usuario_id, token, tokenNew, transaccion = null){
        let sql = "update system_usuarios_sesiones set token =:3 where usuario_id = :1 and token = :2;";

        let query = knex.raw(sql, {1:usuario_id, 2:token, 3:tokenNew})
        if (transaccion)
            query.transacting(transaccion)
        // console.log("isAuthenticated Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Global.builderSelectResponse(query , true);
        return this.Global.checkQueryAll(result);
    }

    // async closeSession(usuario, token, transaccion = null){
    async closeSession(usuario, transaccion = null){
        // let sql = "DELETE FROM system_usuarios_sesiones WHERE usuario_id= :1 and token = :2 ; ";
        let sql = "DELETE FROM system_usuarios_sesiones WHERE usuario_id= :1; ";

        // let query = knex.raw(sql, {1:usuario, 2:token})
        let query = knex.raw(sql, {1:usuario})
        if (transaccion)
            query.transacting(transaccion)
        // console.log("isAuthenticated Query ---------------------------------- ", this.Global.sql(query));
        let result = await this.Global.builderSelectResponse(query , true);
        return this.Global.checkQueryAll(result);
    }
}

export default Query;




/*para llenar los datos de la cabecera

UsuariosModel.prototype.obtenerEmpresasUsuario = function(usuario_id, callback) {
    var that = this;

    var sql = "SELECT b.empresa_id, b.razon_social FROM login_empresas a \
               INNER JOIN empresas b ON b.empresa_id = a.empresa_id\
                WHERE a.login_id = :1  AND a.estado= '1'";

    G.knex.raw(sql,{1:usuario_id}).then(function(resultado){
       callback(false, resultado.rows, resultado);
    }).catch(function(err){
       callback(err);
    });
};


UsuariosModel.prototype.obtenerCentrosUtilidadUsuario = function(empresa_id, login_id, todosCentrosExistentes, pagina, termino, callback) {
    var that = this;
    var parametros = {};
    var query;
    if(todosCentrosExistentes){

        var sql =  " a.centro_utilidad AS centro_utilidad_id, a.descripcion, COALESCE(b.seleccionado_usuario, '0') AS seleccionado_usuario, a.empresa_id, c.razon_social AS nombre_empresa\
                    FROM centros_utilidad a \
                    LEFT JOIN (\
                        SELECT bb.estado AS seleccionado_usuario, bb.centro_utilidad_id, bb.empresa_id FROM login_empresas AS aa\
                        INNER JOIN login_centros_utilidad_bodega bb ON bb.login_empresa_id = aa.id\
                        WHERE aa.login_id = :2 AND aa.estado = '1' AND aa.empresa_id = :1 GROUP BY 1,2,3\
                    ) AS b ON b.centro_utilidad_id = a.centro_utilidad AND a.empresa_id = b.empresa_id\
                    INNER JOIN empresas c ON a.empresa_id = c.empresa_id\
                    WHERE  a.descripcion "+G.constants.db().LIKE+" :3";

        parametros = {1:empresa_id, 2:login_id, 3:"%"+termino+"%"};

        query = G.knex.select(G.knex.raw(sql, parametros)).limit(G.settings.limit).offset((pagina - 1) * G.settings.limit);
    } else {

        var sql = " SELECT bb.estado AS seleccionado_usuario, bb.centro_utilidad_id, bb.empresa_id, cc.razon_social AS nombre_empresa, dd.descripcion FROM login_empresas AS aa\
                    INNER JOIN login_centros_utilidad_bodega bb ON bb.login_empresa_id = aa.id\
                    INNER JOIN empresas cc ON bb.empresa_id = cc.empresa_id\
                    INNER JOIN centros_utilidad dd ON bb.centro_utilidad_id = dd.centro_utilidad and dd.empresa_id = bb.empresa_id\
                    WHERE aa.login_id = :2 AND aa.estado = '1' AND aa.empresa_id = :1 GROUP BY 1,2,3,4,5";

        parametros = {1:empresa_id, 2:login_id};
        query = G.knex.raw(sql, parametros);
    }

    query.then(function(resultado){

       callback(false, resultado.rows || resultado, resultado);
    }).catch(function(err){
        console.log(">>>>>>>>>>>>>>>>>>>> ",err);
       callback(err);
    });

};



UsuariosModel.prototype.obtenerBodegasUsuario = function(empresa_id, login_id, centro_utilidad_id, empresa_id_perfil, callback) {
    var that = this;

    var sql =  "SELECT a.centro_utilidad AS centro_utilidad_id, a.descripcion, a.bodega AS bodega_id, COALESCE(b.seleccionado_usuario, '0') AS seleccionado_usuario\
                FROM bodegas a\
                LEFT JOIN (\
                    SELECT bb.estado AS seleccionado_usuario, bb.centro_utilidad_id, bb.bodega_id FROM login_empresas AS aa\
                    INNER JOIN login_centros_utilidad_bodega bb ON bb.login_empresa_id = aa.id\
                    WHERE aa.login_id = :1 AND aa.empresa_id = :4 GROUP BY 1,2, 3\
                ) AS b ON b.centro_utilidad_id = a.centro_utilidad AND a.bodega = b.bodega_id\
                WHERE a.centro_utilidad = :2 AND a.empresa_id = :3";

    G.knex.raw(sql, {1:login_id, 2:centro_utilidad_id, 3:empresa_id, 4:empresa_id_perfil}).then(function(resultado){
        callback(false, resultado.rows, resultado);

    }).catch(function(err){
        callback(err);
    });
};

*/
