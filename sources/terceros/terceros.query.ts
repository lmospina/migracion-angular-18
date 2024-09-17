import knex from '../../config/db_connection';
import Global from '../../global_helpers/global.helpers';
import Settings from '../../lib/Settings';
import Cnts from '../../lib/Constants';

class TercerosQuery {
    Settings: any;
    Cnts: any;
    Glb: any;

    constructor() {
        this.Settings = Settings;
        this.Cnts = Cnts;
        this.Glb = new Global();
    }

    /**
        * +Descripcion: consulta del listado de clientes segun el criterio de busqueda,
        * @param {empresaId} string : empresa en la cual se encuentra el usuario
        * @param {terminoBusqueda} string : criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
    async listaClientes(empresaId: string, terminoBusqueda: string){

        let sql = " SELECT\
                a.tipo_id_tercero,\
                a.tercero_id,\
                a.direccion,\
                a.telefono,\
                a.email,\
                a.nombre_tercero,\
                a.tipo_id_tercero || ' ' || a.tercero_id || ' - ' || a.nombre_tercero as descripcion,\
                a.tipo_bloqueo_id,\
                c.descripcion as bloqueo,\
                COALESCE(d.contrato_cliente_id,(SELECT contrato_cliente_id FROM vnts_contratos_clientes WHERE estado = '1' and contrato_generico = '1' limit 1)) as contrato_cliente_id,\
                g.pais,\
                f.departamento,\
                e.municipio,\
                d.estado as estado_contrato,\
                CASE when d.fecha_final >= CURRENT_TIMESTAMP THEN true ELSE false END as contrato_vigente,\
                b.sw_tipo_producto,\
                b.sw_unidad_medida\
                FROM terceros as a\
                JOIN terceros_clientes b ON a.tipo_id_tercero = b.tipo_id_tercero AND a.tercero_id = b.tercero_id AND b.empresa_id = :1 \
                LEFT JOIN inv_tipos_bloqueos c ON a.tipo_bloqueo_id = c.tipo_bloqueo_id\
                LEFT JOIN vnts_contratos_clientes as d ON a.tipo_id_tercero = d.tipo_id_tercero AND a.tercero_id = d.tercero_id AND d.empresa_id = :1 AND d.estado='1'\
                LEFT JOIN tipo_mpios e ON a.tipo_pais_id = e.tipo_pais_id AND a.tipo_dpto_id = e.tipo_dpto_id AND a.tipo_mpio_id = e.tipo_mpio_id\
                LEFT JOIN tipo_dptos f ON e.tipo_pais_id = f.tipo_pais_id AND e.tipo_dpto_id = f.tipo_dpto_id\
                LEFT JOIN tipo_pais g ON f.tipo_pais_id = g.tipo_pais_id\
                WHERE \
                (   a.tercero_id "+Cnts.db.LIKE+" :2 OR \
                    a.nombre_tercero "+Cnts.db.LIKE+" :2 \
                )";



        let query = knex.raw(sql, {1:empresaId, 2:"%" + terminoBusqueda + "%"});
        console.log('listaClientes', this.Glb.sql(query));
        let result = await this.Glb.rawSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

     /**
        * +Descripcion: consulta del listado de vendedores
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarVendedores(){

        let sql = `select
            a.tipo_id_vendedor,
            a.vendedor_id,
            a.nombre as descripcion,
            a.telefono
            from vnts_vendedores as a
            WHERE a.estado = '1'`;

        let query = knex.raw(sql);
        let result = await this.Glb.rawSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    /**
        * +Descripcion: consulta del listado de laboratorios
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarLaboratorios(){
        let sql = `SELECT laboratorio_id, descripcion  FROM inv_laboratorios WHERE estado = '1'`;
        let query = knex.raw(sql);
        let result = await this.Glb.rawSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }



    /**
        * +Descripcion: consulta del listado de laboratorios
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarTiposTerceros(){
        let query = knex.column('tipo_id_tercero as id', 'descripcion', 'descripcion as text')
                    .select()
                    .from('tipo_id_terceros')
                    .orderBy('tipo_id_tercero', 'asc');
        let result = await this.Glb.rawSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    /**
        * Descripcion: obtiene tercero de acuerdos a sus llaves primarias
        * @param {empresaId} string : empresa en la cual se encuentra el usuario
        * @param {terminoBusqueda} string : criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
    async obtenerClientePorId(tipoIdTercero:string, terceroId:string, empresaId = ''){
        let sql = ` SELECT
                a.tipo_id_tercero,
                a.tercero_id,
                a.direccion,
                a.telefono,
                a.email,
                a.nombre_tercero,
                a.tipo_bloqueo_id
                ${empresaId ? ", COALESCE(g.contrato_cliente_id,(SELECT contrato_cliente_id FROM vnts_contratos_clientes WHERE estado = '1' and contrato_generico = '1')) as contrato_cliente_id" : ""}
                FROM terceros as a
                LEFT JOIN inv_tipos_bloqueos b ON a.tipo_bloqueo_id = b.tipo_bloqueo_id
                ${empresaId ? `LEFT JOIN vnts_contratos_clientes as g ON a.tipo_id_tercero = g.tipo_id_tercero AND a.tercero_id = g.tercero_id AND g.empresa_id = '${empresaId}' AND g.estado='1'` : ""}
                WHERE
                    a.tercero_id = :1  AND
                    a.tipo_id_tercero = :2`;

        let query = knex.raw(sql, {1:terceroId, 2:tipoIdTercero});
        let result = await this.Glb.rawSelectResponse(query);
        return this.Glb.checkQueryAll(result, null, true);
    }


    /**
        * Descripcion: inserta los productos validos subidos de archivo plano
        * @return {response {error: bool, payload: any[]}}
    */
     async listarOperariosBodega(estadoRegistro: string, terminoBusqueda: string) {
        var columnas = [
            "a.operario_id",
            "a.nombre as nombre_operario",
            "a.nombre as descripcion",
            "a.usuario_id",
            "b.usuario as descripcion_usuario",
            "a.estado",
            knex.raw("case when a.estado='1' then 'Activo' else 'Inactivo' end as descripcion_estado")
        ];

        var query = knex.column(columnas).
        from("operarios_bodega as a").
        leftJoin("system_usuarios as b","a.usuario_id", "b.usuario_id").
        where(function(){
            if(estadoRegistro){
                this.where("a.estado", estadoRegistro);
            }
        });
        if(terminoBusqueda)
            query.andWhere("a.nombre", Cnts.db.LIKE, "%" + terminoBusqueda + "%");
        let result = await this.Glb.builderSelectResponse(query ,true);
        return this.Glb.checkQueryAll(result);
    }


    /**
        * Descripcion: inserta los productos validos subidos de archivo plano
        * @return {response {error: bool, payload: any[]}}
    */
     async seleccionarOperarioPorUsuarioId(usuarioId: string) {
        let query = knex.raw(`select operario_id, nombre as nombre_operario, usuario_id, estado from operarios_bodega where usuario_id = ?`, [usuarioId]);
        let result = await this.Glb.builderSelectResponse(query ,true);
        return this.Glb.checkQueryAll(result, 'No se ha parametrizado un operario de bodega con el usuario esoecificado', true);
    }

    /**
        * Descripcion: consulta del listado de clientes segun el criterio de busqueda
        * @return {response {error: bool, payload: any[]}}
    */
    async listarClientesCiudad(obj:any) {
        var where = "";
        var parametros = {};
        parametros = {1:obj.empresaId, 2:"%" + obj.terminoBusqueda + "%"};
        if(obj.estado === '0'){
            where = "  a.tipo_pais_id = :3  and a.tipo_dpto_id= :4 and a.tipo_mpio_id= :5 and ";
            parametros =  {1:obj.empresaId, 2:"%" + obj.termino_busqueda + "%", 3: obj.paisId, 4: obj.departamentoId, 5: obj.ciudadId};
        } 
        
        var sql = "select a.tipo_id_tercero,\
                    a.tercero_id,\
                    a.nombre_tercero as descripcion,\
                    g.tipo_pais_id as pais_id,\
                    g.pais as nombre_pais,\
                    f.tipo_dpto_id as departamento_id,\
                    f.departamento as nombre_departamento,\
                    e.tipo_mpio_id as ciudad_id,\
                    e.municipio as nombre_ciudad,\
                    a.direccion,\
                    a.telefono,\
                    a.email,\
                    a.tipo_bloqueo_id,\
                    c.descripcion as bloqueo,\
                    false as check\
                    from terceros a\
                    inner join terceros_clientes b on a.tipo_id_tercero = b.tipo_id_tercero AND a.tercero_id = b.tercero_id \
                    left join inv_tipos_bloqueos c on a.tipo_bloqueo_id = c.tipo_bloqueo_id\
                    left join tipo_mpios e on a.tipo_pais_id = e.tipo_pais_id AND a.tipo_dpto_id = e.tipo_dpto_id AND a.tipo_mpio_id = e.tipo_mpio_id\
                    left join tipo_dptos f on e.tipo_pais_id = f.tipo_pais_id AND e.tipo_dpto_id = f.tipo_dpto_id \
                    left join tipo_pais g on f.tipo_pais_id = g.tipo_pais_id\
                    WHERE b.empresa_id = :1 AND "+where+" \
                    (\
                        a.tipo_id_tercero :: varchar "+Cnts.db.LIKE+" :2 or\
                        a.tercero_id :: varchar "+Cnts.db.LIKE+"  :2 or\
                        a.nombre_tercero :: varchar "+Cnts.db.LIKE+" :2 \
                    )\
                    ORDER BY a.nombre_tercero ";
        
        let query =  knex.raw(sql, parametros)
        // console.log("Query de listarClientesCiudad ---------------------- ", query.toString());
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async listarProveedores(termino_busqueda, empresa){
        var sql = " select \
                b.codigo_proveedor_id,\
                a.tipo_id_tercero,\
                a.tercero_id,\
                a.nombre_tercero as descripcion,\
                a.direccion,\
                a.telefono \
                from terceros a \
                inner join terceros_proveedores b on a.tipo_id_tercero = b.tipo_id_tercero and a.tercero_id = b.tercero_id and b.empresa_id = '" +empresa+"'\
                where a.tipo_id_tercero ilike :1 or \
                a.tercero_id ilike :1 or \
                a.nombre_tercero ilike :1 or \
                a.direccion ilike :1 or  \
                a.telefono ilike :1 ORDER BY 4 " ;

    
        var query = knex.raw(sql, {1:"%"+termino_busqueda+"%"});
        // console.log("listarProveedores Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query , true);
        return this.Glb.checkQueryAll(result);
    }

}

export default TercerosQuery;
