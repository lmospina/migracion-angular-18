import { string } from 'sql-formatter/lib/src/lexer/regexFactory';
import knex from '../../config/db_connection';
import Global from '../../global_helpers/global.helpers';
// import Stns from '../../lib/Settings';
import Cnts from '../../lib/Constants';





export default class GlobalQry {

    Glb: Global;
    knex: any = knex;

    constructor() {
        this.Glb = new Global();
    }


    async obtenerVariableSystemTmp(obj) {
        return await this.obtenerVariableSystem(obj.var, obj.modulo, obj.validar || true);
    }

    async obtenerVariablesSystem(variable:any[], modulo:string|number = null, obj:any = {}) {
        let variables = await this.obtenerVariableSystem(variable, modulo, obj)          
        let retorno = {}
        console.log('variables ::::::::::::::::::', variables);
        variables.forEach(item => {
            retorno[item.variable] = item.valor;
        })
        return retorno;
    }

    async obtenerVariableSystem(variable:any, modulo:string|number = null, obj:any = {}) {
        var sql = "a.valor, a.variable FROM system_modulos_variables as a ";
        var query = knex.select(knex.raw(sql));
        query.where(knex.raw(`a.variable ` + (Array.isArray(variable) ? `in (${variable.map(item => "'" + item + "'" ).join(',')})` :` = '${variable}'`)));
        if(modulo) query.andWhere('a.modulo', modulo)
        // console.log("Query de obtenerVariableSystem", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, obj.validar !== false ? 'Error al obtener la variable del sistema' : null, Array.isArray(variable) ? null : 'valor');
    }

    async consultarParametrosRetencionObj(obj:any) {
        let data = await this.consultarParametrosRetencion(obj);
        console.log('consultarParametrosRetencionObj :::::::::::::::', data);
        return obj.anios || obj.varios ? this.Glb.aObj({ data, keyFn: obj.keyFn ? obj.keyFn : i => i.anio }) : data;
    }

    async consultarParametrosRetencion(obj:any) {
        var query = knex.select('*')
        .from('vnts_bases_retenciones')
        .where(function () {
            this.andWhere("estado", '1')
                .andWhere("empresa_id", obj.empresaId);
            
            
            if(obj.anios){
                this.andWhere(knex.raw(`anio in (${obj.anios.map(item => `'${item}'`).join(',')})`))
            } else if(obj.varios){
                this.whereRaw("CAST(anio AS INTEGER) >= (CAST(TO_CHAR(NOW(), 'YYYY') AS INTEGER) - ?)", [obj.varios]);
            } else if(obj.anio){
                this.andWhere('anio', knex.raw(obj.anio));
            } else {
                this.andWhere(knex.raw("anio = TO_CHAR(NOW(),'YYYY')")) 
            }
        });
        // console.log("Query de consultarParametrosRetencion", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al consultar parametros retención', obj.anios || obj.varios ? null : true);
    }
    
    async listarCentrosUtilidadbodega(obj:any){
        let where = ""
        let parametros = {}
        if(obj.estado === '3'){
            where = "where a.empresa_id in ('FD','99','01') AND b.estado ='1' AND b.descripcion " + Cnts.db.LIKE + " :1 "
            parametros = {1: "%" + obj.terminoBusqueda + "%"}
        } else {
            where = "where b.estado ='1' and b.descripcion " + Cnts.db.LIKE + " :1 "
            parametros = {1: "%" + obj.terminoBusqueda + "%"}
        }

        let sql = " select \
                a.tipo_pais_id,\
                a.tipo_dpto_id,\
                a.tipo_mpio_id,\
                a.empresa_id,\
                b.centro_utilidad as centro_utilidad_id, \
                b.descripcion,\
                b.bodega,\
                b.ubicacion,\
                a.telefono,\
                false as check\
            from centros_utilidad a \
            INNER JOIN bodegas b ON (a.centro_utilidad = b.centro_utilidad and a.empresa_id = b.empresa_id)" + where +" order By b.descripcion ASC"

        let query =  knex.raw(sql, parametros)
        // console.log("Query de listarCentrosUtilidadbodega ---------------------- ", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }


    /**
        * +Descripcion: consulta del listado de empresas (o bodegas) que son las permitidas para pedidos multiple
        * @param {obj} {}any : {sw_modulo: '0-modulo farmacia 1-modulo cliente'}
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarBodegasPedidos(obj:any){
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
            andWhere("a.sw_modulo", obj.sw_modulo).
            orderByRaw("orden asc");

        let result =  await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'No hay bodegas pedidos parametrizados');
    }

    async listarFarmaciasTerceros(obj:any){
        var sql = " select \
                c.empresa_id,\
                c.centro_utilidad as centro_utilidad_id,\
                b.bodega,\
                b.descripcion\
                from bodegas as b\
                inner join centros_utilidad as c on (b.centro_utilidad = c.centro_utilidad and c.empresa_id = b.empresa_id)\
                where b.empresa_id ='99'  and c.estado = '1' and b.estado = '1' and b.descripcion " + Cnts.db.LIKE + " :4 \
                order By b.descripcion ASC";
        let parametros = {4: "%" + obj.terminoBusqueda + "%"};
        let query = knex.raw(sql, parametros);
        // console.log("Query de listarFarmaciasTerceros ---------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async listarCentrosUtilidadbodegaClientes(obj:any){
        var where = "";
    var parametros = {};
     if(obj.estado === '3'){
        where = "where a.empresa_id in ('FD','99','01') AND b.estado ='1' AND b.descripcion " + Cnts.db.LIKE + " :1 ";
        parametros = {1: "%" + obj.terminoBusqueda + "%"};
    } else {
        where = "where b.estado ='1' and b.descripcion " + Cnts.db.LIKE + " :1 ";
        parametros = {1: "%" + obj.terminoBusqueda + "%"};
    }

    var sql = " select * from\
                (select\
                        a.tipo_pais_id,\
                        a.tipo_dpto_id,\
                        a.tipo_mpio_id,\
                        a.empresa_id,\
                        b.centro_utilidad as centro_utilidad_id,\
                        b.descripcion,\
                        b.bodega,\
                        b.ubicacion,\
                        a.telefono,\
                        '' tipo_id_tercero,\
                        '' as tercero_id\
                    from\
                        centros_utilidad a\
                    INNER JOIN\
                        bodegas b\
                            ON (\
                                a.centro_utilidad = b.centro_utilidad\
                                and a.empresa_id = b.empresa_id\
                            )\
                    "+where+"\
                    order By\
                        b.descripcion asc) as a \
                union all\
                select\
                    a.tipo_pais_id,\
                    a.tipo_dpto_id,\
                    a.tipo_mpio_id,\
                    b.empresa_id,\
                    '1 ' as centro_utilidad_id,\
                    a.nombre_tercero as descripcion,\
                    '03' as bodega,\
                    a.direccion as ubicacion,\
                    a.telefono,\
                    a.tipo_id_tercero,\
                    a.tercero_id\
                from\
                    terceros as a\
                join terceros_clientes b on\
                    a.tipo_id_tercero = b.tipo_id_tercero\
                    and a.tercero_id = b.tercero_id\
                    and b.empresa_id = '"+obj.empresaId+"'\
                left join inv_tipos_bloqueos c on\
                    a.tipo_bloqueo_id = c.tipo_bloqueo_id\
                left join vnts_contratos_clientes as d on\
                    a.tipo_id_tercero = d.tipo_id_tercero\
                    and a.tercero_id = d.tercero_id\
                    and d.empresa_id = '"+obj.empresaId+"'\
                    and d.estado = '1'\
                left join tipo_mpios e on\
                    a.tipo_pais_id = e.tipo_pais_id\
                    and a.tipo_dpto_id = e.tipo_dpto_id\
                    and a.tipo_mpio_id = e.tipo_mpio_id\
                left join tipo_dptos f on\
                    e.tipo_pais_id = f.tipo_pais_id\
                    and e.tipo_dpto_id = f.tipo_dpto_id\
                left join tipo_pais g on\
                    f.tipo_pais_id = g.tipo_pais_id\
                where a.tipo_bloqueo_id = '1'";

    var query = knex.raw(sql, parametros);
        console.log("Query de listarCentrosUtilidadbodegaClientes ---------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async listarFarmaciasTercerosBodegas(obj:any){
        var sql = " select * from\
            (select\
                c.empresa_id,\
                d.centro_utilidad as centro_utilidad_id,\
                d.bodega,\
                d.descripcion\
            from\
                centros_utilidad c\
            inner join\
                bodegas d\
                on\
                    (c.centro_utilidad = d.centro_utilidad\
                    and c.empresa_id = d.empresa_id)\
            where\
                d.estado = '1'\
                and d.empresa_id not in ('99')\
                and d.descripcion " + Cnts.db.LIKE + " :4 ) as a";

        var query = knex.raw(sql, {4: "%" + obj.terminoBusqueda + "%"});
        // console.log("Query de listarFarmaciasTercerosBodegas ---------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async obtenerUsuarioPorId(usuarioId: number|string){
        let sql = `
            SELECT a.*, b.ruta_avatar, c. * FROM system_usuarios a
            LEFT JOIN system_usuarios_configuraciones b ON a.usuario_id = b.usuario_id
            LEFT JOIN (
                    SELECT bb.id as id_rol, bb.nombre as nombre_rol, bb.observacion as observacion_rol , aa.login_id, aa.id as login_empresas_id, aa.empresa_id FROM login_empresas aa
                    INNER JOIN roles bb ON aa.rol_id = bb.id
                    WHERE aa.predeterminado = '1' AND aa.login_id = :1
            ) c ON a.usuario_id = c.login_id
            where a.usuario_id = :1;`;
        var query = knex.raw(sql, {1:usuarioId});
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al obtener usuario', true);
    }


    async listarTipoDocumento() {
        let sql = `
        select
            "tipo_id_tercero" as "id",
            "descripcion"
        from
            "tipo_id_terceros"
        order by
            "tipo_id_tercero" asc`;
        const query = knex.raw(sql);
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async tiposIdPaciente() {
        let sql = `SELECT
              tipo_id_paciente,
              descripcion || '(' || tipo_id_paciente || ')' as descripcion,
              indice_de_orden,
              codigo_alterno
              FROM
              tipos_id_pacientes
              ORDER BY indice_de_orden ASC;`;
        const query = knex.raw(sql);
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }


    async obtenerParametrosFacturacion(obj) {
        var sql = `
            select
                --pr.numero_resolucion,
                --TO_CHAR(pr.fecha_inicio,'yyyy-mm-dd') as fecha_inicio,
                --TO_CHAR(pr.fecha_fin,'yyyy-mm-dd') as fecha_fin,
                --pr.numeracion_desde,
                --pr.numeracion_hasta,
                --pr.numero_resolucion_bq,
                --TO_CHAR(pr.fecha_inicio_bq,'yyyy-mm-dd') as fecha_inicio_bq,
                --TO_CHAR(pr.fecha_fin_bq,'yyyy-mm-dd') as fecha_fin_bq,
                --pr.numeracion_desde_bq,
                --pr.numeracion_hasta_bq ,
                pd.*
            from
                parametros_dian as pd
                --,parametros_resolucion as pr
            where
                pd.prod = :1`;
        const query = knex.raw(sql, {1: obj.prod});
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, obj.validar === false ? null :  'No se puedieron obtener los parametros de facturación', true);
    }








}
