import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';

class Query {

    Error: Error;

    constructor() {
        this.Error = new Error();
    }

    async verifyCredentials(obj: any) {
        const query = await knex.select()
            .from('system_usuarios')
            .where({ usuario: obj.userName, passwd: obj.password });

        return query;
    }

    async obtenerRolUsuarioPorEmpresa(empresa_id: any, usuario_id: any, callback: any) {
        var sql = "SELECT b. *, a.id as login_empresa_id, a.empresa_id FROM login_empresas a\
                   INNER JOIN roles b ON a.rol_id = b.id \
                   WHERE a.empresa_id = :1 AND a.login_id = :2";
        const query = await knex.raw(sql, {1:empresa_id, 2:usuario_id})
        
        return query;
    };

    // obtenerRolUsuarioPorEmpresa - al resolver la promesa
    /*.then(function(resultado: any){
        var rol = undefined;
        if (resultado.rows.length > 0 && resultado.rows[0].id) {
            rol = resultado.rows[0];
        }
        callback(false, rol, resultado); 
    }).catch(function(err: any){
        console.log("Error obtenerRolUsuarioPorEmpresa:",err);
        callback(err);
    });*/

    async listarModulosUsuario(rol_id: any, empresa_id: any, login_id: any, aliasModulos: any, callback: any) {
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
                    INNER JOIN modulos c ON b.modulo_id = c.id and c.estado = '1'\
                    WHERE a.rol_id = :1 AND a.empresa_id = :2 AND a.login_id = :3 and (c.app_token is null or c.app_token = 'dusoft-web') "+sqlAux+"  ORDER BY id";        
        const query = await knex.raw(sql, {1:rol_id, 2:empresa_id, 3:login_id});

        return query;
    }; 

    // listarModulosUsuario - al resolver la promesa
    /*
    .then(function(resultado: any){
        callback(false, resultado.rows);

    }).catch(function(err: any){
        callback(err);
    });
    */

    async listarUsuarioModuloOpciones(modulo_id: any, rol_id: any, empresa_id: any, usuario_id: any, opcion_id: any, callback: any) {
        var sqlAux = "";
        
        if(opcion_id && opcion_id !== ""){
            sqlAux = " and a.id = "+opcion_id;
        }
        var sql = "SELECT a.*, b.rol_id, b.rol_opcion_id, b.estado_opcion_rol FROM modulos_opciones as a\
                LEFT JOIN (\
                        SELECT cc.id as rol_opcion_id, bb.modulo_id, cc.modulos_opcion_id, cc.estado as estado_opcion_rol, aa.rol_id FROM login_empresas as aa\
                        INNER JOIN login_modulos_empresas bb ON aa.id = bb.login_empresas_id AND bb.modulo_id = :1 \
                        INNER JOIN login_modulos_opciones cc ON cc.	login_modulos_empresa_id = bb.id\
                        WHERE aa.empresa_id = :3   AND aa.rol_id = :2 AND aa.login_id = :4 \
                ) as b ON b.modulo_id = a.modulo_id AND b.modulos_opcion_id = a.id\
                WHERE a.modulo_id =  :1 "+sqlAux+" ORDER BY a.id DESC";
        const query = await knex.raw(sql, {1:modulo_id, 2:rol_id, 3:empresa_id, 4:usuario_id});
        
        return query;
    };

    // listarUsuarioModuloOpciones - al resolver la promesa
    /* 
    .then(function(resultado){
            callback(false, resultado.rows, resultado);

        }).catch(function(err){
            callback(err);
        });
    */

    async listarVariablesPorModulo(modulo_id: any, callback: any) {
        var sql = "SELECT * FROM modulos_variables  a\
                WHERE a.modulo_id =  :1 ORDER BY a.id";
        const query = await knex.raw(sql, {1:modulo_id})
        
        return query;
    };

    // listarVariablesPorModulo - al resolver la promesa
    /*
    .then(function(resultado: any){
            callback(false, resultado.rows);

        }).catch(function(err: any){
            callback(err);
        });
    */

    async obtenerCentrosUtilidadUsuario(empresa_id: any, login_id: any, todosCentrosExistentes: any, pagina: any, termino: any, callback: any) {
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
            query = await knex.select(knex.raw(sql, parametros)).limit(G.settings.limit).offset((pagina - 1) * G.settings.limit);
        } else {    
            var sql = " SELECT bb.estado AS seleccionado_usuario, bb.centro_utilidad_id, bb.empresa_id, cc.razon_social AS nombre_empresa, dd.descripcion FROM login_empresas AS aa\
                        INNER JOIN login_centros_utilidad_bodega bb ON bb.login_empresa_id = aa.id\
                        INNER JOIN empresas cc ON bb.empresa_id = cc.empresa_id\
                        INNER JOIN centros_utilidad dd ON bb.centro_utilidad_id = dd.centro_utilidad and dd.empresa_id = bb.empresa_id\
                        WHERE aa.login_id = :2 AND aa.estado = '1' AND aa.empresa_id = :1 GROUP BY 1,2,3,4,5";          
            parametros = {1:empresa_id, 2:login_id};
            query = await knex.raw(sql, parametros);
        }
        // crear el g.settings
        return query;     
    };

    // obtenerCentrosUtilidadUsuario - al resolver la promesa
    /*.then(function(resultado: any){
        
        callback(false, resultado.rows || resultado, resultado);
        }).catch(function(err: any){
            console.log(">>>>>>>>>>>>>>>>>>>> ",err);
        callback(err);
        });*/
    
    async obtenerBodegasUsuario(empresa_id: any, login_id: any, centro_utilidad_id: any, empresa_id_perfil: any, callback: any) {       
        var sql =  "SELECT a.centro_utilidad AS centro_utilidad_id, a.descripcion, a.bodega AS bodega_id, COALESCE(b.seleccionado_usuario, '0') AS seleccionado_usuario\
                    FROM bodegas a\
                    LEFT JOIN (\
                        SELECT bb.estado AS seleccionado_usuario, bb.centro_utilidad_id, bb.bodega_id FROM login_empresas AS aa\
                        INNER JOIN login_centros_utilidad_bodega bb ON bb.login_empresa_id = aa.id\
                        WHERE aa.login_id = :1 AND aa.empresa_id = :4 GROUP BY 1,2, 3\
                    ) AS b ON b.centro_utilidad_id = a.centro_utilidad AND a.bodega = b.bodega_id\
                    WHERE a.centro_utilidad = :2 AND a.empresa_id = :3";

        const query = await knex.raw(sql, {1:login_id, 2:centro_utilidad_id, 3:empresa_id, 4:empresa_id_perfil})
        return query;
    };

    //obtenerBodegasUsuario - al resolver la promesa
    /*
    .then(function(resultado: any){
        callback(false, resultado.rows, resultado);
    }).catch(function(err: any){
        callback(err);
    });
    */

}

export default Query;



// info tal cual está en el backend actual de producción
/*

UsuariosModel.prototype.obtenerRolUsuarioPorEmpresa = function(empresa_id, usuario_id, callback) {
    var sql = "SELECT b. *, a.id as login_empresa_id, a.empresa_id FROM login_empresas a\
               INNER JOIN roles b ON a.rol_id = b.id \
               WHERE a.empresa_id = :1 AND a.login_id = :2";

    G.knex.raw(sql, {1:empresa_id, 2:usuario_id}).then(function(resultado){
        var rol = undefined;
        if (resultado.rows.length > 0 && resultado.rows[0].id) {
            rol = resultado.rows[0];
        }
        callback(false, rol, resultado);

    }).catch(function(err){
        console.log("Error obtenerRolUsuarioPorEmpresa:",err);
        callback(err);
    });
    
};




ModuloModel.prototype.listarModulosUsuario = function(rol_id, empresa_id, login_id, aliasModulos, callback) {
    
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
                INNER JOIN modulos c ON b.modulo_id = c.id and c.estado = '1'\
                WHERE a.rol_id = :1 AND a.empresa_id = :2 AND a.login_id = :3 and (c.app_token is null or c.app_token = 'dusoft-web') "+sqlAux+"  ORDER BY id";

    G.knex.raw(sql, {1:rol_id, 2:empresa_id, 3:login_id}).then(function(resultado){
        callback(false, resultado.rows);

    }).catch(function(err){
        callback(err);
    });
};


ModuloModel.prototype.listarUsuarioModuloOpciones = function(modulo_id, rol_id, empresa_id, usuario_id, opcion_id, callback) {
    
    var sqlAux = "";
    
    if(opcion_id && opcion_id !== ""){
        sqlAux = " and a.id = "+opcion_id;
    }
    
    var sql = "SELECT a.*, b.rol_id, b.rol_opcion_id, b.estado_opcion_rol FROM modulos_opciones as a\
               LEFT JOIN (\
                    SELECT cc.id as rol_opcion_id, bb.modulo_id, cc.modulos_opcion_id, cc.estado as estado_opcion_rol, aa.rol_id FROM login_empresas as aa\
                    INNER JOIN login_modulos_empresas bb ON aa.id = bb.login_empresas_id AND bb.modulo_id = :1 \
                    INNER JOIN login_modulos_opciones cc ON cc.	login_modulos_empresa_id = bb.id\
                    WHERE aa.empresa_id = :3   AND aa.rol_id = :2 AND aa.login_id = :4 \
               ) as b ON b.modulo_id = a.modulo_id AND b.modulos_opcion_id = a.id\
               WHERE a.modulo_id =  :1 "+sqlAux+" ORDER BY a.id DESC";
    
    G.knex.raw(sql, {1:modulo_id, 2:rol_id, 3:empresa_id, 4:usuario_id}).then(function(resultado){
        callback(false, resultado.rows, resultado);

    }).catch(function(err){
        callback(err);
    });
};

ModuloModel.prototype.listarVariablesPorModulo = function(modulo_id, callback) {
    var sql = "SELECT * FROM modulos_variables  a\
               WHERE a.modulo_id =  :1 ORDER BY a.id";

    G.knex.raw(sql, {1:modulo_id}).then(function(resultado){
        callback(false, resultado.rows);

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
};*/