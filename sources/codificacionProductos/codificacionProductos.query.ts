import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Settings from '../../lib/Settings';
import Constants from '../../lib/Constants';

class Query {

    Error: Error;
    Settings: any;
    Constants: any;
    Global: any;
    knex: any = knex;
    result: any

    constructor() {
        this.Error = new Error();
        this.Settings = Settings;
        this.Constants = Constants;
        this.Global = new Global();
    }

    async listarFacturas(obj: any){
        console.log('obj =============', obj);
        var sql = `
        SELECT fd.prefijo, fd.factura_fiscal, t.nombre_tercero as tercero,fdd.codigo_producto, fc_descripcion_producto(fdd.codigo_producto), fdd.cantidad, fdd.valor_unitario, fdd.cantidad*fdd.valor_unitario as subtotal
        FROM inv_facturas_despacho fd
        INNER JOIN inv_facturas_despacho_d fdd on fd.prefijo = fdd.prefijo and fd.factura_fiscal = fdd.factura_fiscal
        INNER JOIN terceros t on t.tercero_id = fd.tercero_id
        where fd.prefijo = :1 and fd.factura_fiscal = :2
        `;
        var parametros = {
            1: obj.prefijo,
            2: obj.factura,
        };
        const query_0 = knex.raw(sql, parametros);
        console.log('epa', query_0.toString());
        return await this.Global.rawSelectResponse(query_0);
    }

    async principalListaProductosCreadosBuscados(obj:any){
        const response = await this.listaProductosCreadosBuscados(obj)
        if (response.error) {            
            return response
        }else if (response.payload.length > 0){
            let params =  response.payload
            let lengthDatos = params.length
            let count = 0
            let item:any
    
            while (count < lengthDatos) {
                let llave = Object.keys(params)[count]
                item = params[llave]
                count++
    
                const result = await this.listaFactorConversion(item.codigo_producto)
                const resultMed = await this.listarMedicamentos(item.codigo_producto)
                const resultNvlUso = await this.listarNivelesUso(item.codigo_producto)
                const resultNvlAtenc = await this.listarNivelesAtencion(item.codigo_producto)
                const resultCodUNSPSC = await this.listarDatosCUNSCP(item.cod_unspsc)
                const resultViasAdminXProd = await this.listarViasAdminXProd(item.codigo_producto)
    
                item.conversion = result.payload
                item.medicamentos = resultMed.payload
                item.nivelesUso = resultNvlUso.payload
                item.nivelesAtencion = resultNvlAtenc.payload
                item.descripcion_unspsc = resultCodUNSPSC.payload[0]
                item.viasAdministracion = resultViasAdminXProd.payload
                
                if (count == lengthDatos) {
                    return {error: false, payload: params} 
                } 
            }
        }else{
            return response
        }
    }

    

    async listarViasAdminXProd(obj:any){//Lista las vias de administracion x producto seleccionado
        let sql = `select
                inv.via_administracion_id as id,
                hc.nombre as descripcion
            from
                inv_medicamentos_vias_administracion as inv,
                hc_vias_administracion as hc
            where
                inv.via_administracion_id = hc.via_administracion_id 
                and codigo_medicamento = '${obj}';`

        const query_0 = knex.raw(sql)
        // console.log("listarViasAdmin Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);        
    }

    async listarNivelesAtencion(obj:any){
        let sql = `select * from inv_producto_x_nivel_atencion where codigo_producto = '${obj}'`

        const query_0 = knex.raw(sql)
        // console.log("listarNivelesAtencion Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);        
    }
    

    async listarNivelesUso(obj:any){
        let sql = `select
                n.producto_x_nivel_de_uso, n.codigo_producto, n.nivel_de_uso_id, u.descripcion 
            from
                inv_producto_x_nivel_de_uso as n
            inner join
                inv_niveles_de_uso as u
                on u.nivel_de_uso_id = n.nivel_de_uso_id  
            where codigo_producto = '${obj}'`

        const query_0 = knex.raw(sql)
        // console.log("listarNivelesUso Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);        
    }

    async listarMedicamentos(obj:any){
        let sql = `SELECT
                med.sw_fotosensible,
                med.cod_forma_farmacologica,
                inv.cod_adm_presenta AS cod_concentracion,
                med.concentracion_forma_farmacologica,
                med.sw_farmacovigilancia,
                med.descripcion_alerta,
                med.sw_liquidos_electrolitos,
                med.sw_uso_controlado,
                med.sw_antibiotico,
                med.sw_refrigerado,
                med.sw_alimento_parenteral,
                med.sw_alimento_enteral,
                med.dias_previos_vencimiento,
                med.cod_principio_activo                   
            FROM
                medicamentos med, inventarios_productos inv
            WHERE
                med.codigo_medicamento = inv.codigo_producto
                AND med.codigo_medicamento = '${obj}'`

        const query_0 = knex.raw(sql)
        // console.log("listarMedicamentos Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);        
    }

    async listaFactorConversion(obj:any){
        let sql = `select
                hc.codigo_producto,
                hc.unidad_id,
                u.descripcion,
                hc.unidad_dosificacion,
                hc.factor_conversion,
                hc.usuario_id,
                hc.fecha_registro 
            from
                hc_formulacion_factor_conversion hc
            inner join
                unidades u
                on u.unidad_id = hc.unidad_id 
            where
                codigo_producto = :1`

        let parametros = {1: obj}

        const query_0 = knex.raw(sql, parametros)
        // console.log("listaFactorConversion Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);        
    }

    async listaTiposRiesgos(obj:any){
        let sql = `select id, codigo as descripcion, descripcion as dscp from inv_tipos_riesgos_insumos;`

        const query_0 = knex.raw(sql)
        // console.log("listaTiposRiesgos Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);        
    }

    async listaProductosCreadosBuscados(obj:any){
        let filtro = '';

        if (!this.Global.isEmpty(obj.grupoId))
            filtro += " and prod.Grupo_Id = '" + obj.grupoId + "' ";
        if (!this.Global.isEmpty(obj.claseId))
            filtro += " and prod.Clase_Id = '" + obj.dlaseId + "' ";
        if (!this.Global.isEmpty(obj.subClaseId))
            filtro += " and prod.SubClase_Id = '" + obj.subClaseId + "' ";
        if (!this.Global.isEmpty(obj.descripcion))
            filtro += " and prod.descripcion ILike '%" + obj.descripcion + "%'  ";

        if (!this.Global.isEmpty(obj.codAnatoFarmacologico))
            filtro += " and prod.cod_anatofarmacologico = '" + obj.codAnatoFarmacologico + "' ";

        if (!this.Global.isEmpty(obj.codigoBarras))
            filtro += " and prod.codigo_barras ILike '%" + obj.codigoBarras + "%' ";

        if (!this.Global.isEmpty(obj.codigoProducto))
            filtro += " and prod.codigo_producto ILike '%" + obj.codigoProducto + "%' ";

        if (!this.Global.isEmpty(obj.tipoProducto))
            filtro += " and prod.sw_regulado  =  '" + obj.tipoProducto + "' ";

        let sql = `select
            grp.descripcion as Grupo,
            cla.descripcion as Clase,
            sub.descripcion as Subclase,
            prod.codigo_producto,
            prod.descripcion,
            prod.contenido_unidad_venta || '  ' || uni.descripcion as presentacion,
            prod.contenido_unidad_venta,
            uni.descripcion || '-' ||prod.unidad_id as presentacion_desc,
            prod.descripcion || ' ' || prod.contenido_unidad_venta || ' ' || uni.descripcion || ' ' || pc.descripcion || ' X ' || prod.cantidad as descripcion_full,
            prod.porc_iva::integer as iva,
            prod.estado,
            grp.sw_medicamento,
            pc.descripcion || ' X ' || prod.cantidad as presentacion_comercial,
            pc.descripcion as presentacion_come,
            prod.cantidad,
            case
                when prod.sw_regulado = '1' then 'SI'
                else 'NO'
            end as producto_regulado,
            prod.sw_regulado,
            '' as modificar,
            '' as conversion,
            '' as medicamentos,
            '' as estadoInactivar,
            '' as nivelesAtencion,
            '' as nivelesUso,
            '' as viasAdministracion,
            prod.tipo_producto_id,
            prod.Grupo_Id,
            cla.clase_id,
            sub.subclase_id,
            prod.producto_id,
            prod.codigo_cum,
            prod.codigo_barras,
            tp.pais,
            tp.tipo_pais_id,
            uni.descripcion as dscp,
            --case 
            --    when prod.sw_pos = '1' then true
            --    when prod.sw_pos = '0' then false
            --end	as prod_pos,
            prod.sw_pos as prod_pos,
            '' as descripcion_unspsc,
            prod.cod_unspsc,           
            --case 
            --    when prod.sw_sisdis = '1' then true
            --    when prod.sw_sisdis = '0' then false
            --end	as sw_sisdis,
            prod.sw_sisdis as sw_sisdis,
            prod.cod_anatofarmacologico,            
            prod.unidad_id,
            prod.mensaje_id,
            prod.codigo_mindefensa,
            prod.cantidad_blister,
            prod.sw_generico,
            prod.sw_venta_directa,
            prod.cod_adm_presenta,
            prod.tratamiento_id,
            prod.tipo_riesgo_id,
            prod.titular_reginvima_id,
            prod.estado_invima,
            prod.codigo_alterno,
            --case 
            --	when prod.codigo_sisdis is null then '0'
            --	else prod.codigo_sisdis
            --end as codigo_sisdis
            prod.codigo_sisdis,
            prod.codigo_invima,
            prod.codigo_fofo,
            prod.presentacioncomercial_id,
            prod.dci_id,
            prod.fabricante_id,
            to_char(prod.vencimiento_codigo_invima, 'Dy Mon DD YYYY HH24:MI:SS "GMT"TZ') as vencimiento_codigo_invima,
            prod.vencimiento_codigo_invima as fecha_vencimiento_invima,
            --prod.rips_no_pos,
            case
                when prod.rips_no_pos = '' then null 
                else prod.rips_no_pos
            end as rips_no_pos,
            prod.cod_acuerdo228_id,
            prod.descripcion_abreviada
        from
            inv_grupos_inventarios grp,
            inv_clases_inventarios cla,
            inv_subclases_inventarios sub,
            inventarios_productos prod,
            unidades uni,
            inv_presentacioncomercial as pc,
            tipo_pais as tp
        where
            grp.Grupo_Id = cla.Grupo_Id
            and
                cla.sw_tipo_empresa = '0'
            and
                cla.Clase_Id = sub.Clase_Id
            and
                sub.Grupo_Id = grp.Grupo_Id
            and
                sub.SubClase_Id = prod.SubClase_Id
            and
                sub.Grupo_Id = prod.Grupo_Id
            and
                sub.Clase_Id = prod.Clase_Id
            and
                prod.unidad_id = uni.unidad_id
            and
                prod.presentacioncomercial_id = pc.presentacioncomercial_id
            and 
                tp.tipo_pais_id = prod.tipo_pais_id            
            ${filtro}
            ORDER BY grp.Grupo_Id, prod.estado DESC,prod.descripcion ASC
            limit 50`

        let parametros = {1: obj.empresaId, 2: "%"+obj.filtroBusqueda+"%"}

        const query_0 = knex.raw(sql)
        console.log("listaProductosCreadosBuscados Query ---------------------------------- ", query_0.toString());
        return await this.Global.rawSelectResponse(query_0);
    }

    async actualizaPrecioReg(obj:any){
        let sql = `update inventarios
            set precio_regulado = ${obj.precioReg}
            where codigo_producto = '${obj.codProducto}'`

        const query_0 = knex.raw(sql)
        // console.log("actualizaPrecioReg Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarGrupos(){
        let sql = `select
                    grupo_id,
                    descripcion as dscrpcion ,
                    grupo_id || ' - ' || descripcion as descripcion,
                    sw_medicamento,
                    sw_vende,
                    sw_insumos
                from
                    inv_grupos_inventarios igi`;

        const query_0 = knex.raw(sql)
        // console.log("listarGrupos Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarUnidadMedida(){
        let sql = `select
                    u.unidad_id as id,
                    u.descripcion as desc,
                    u.abreviatura,
                    u.descripcion ||'-'||u.unidad_id as descripcion
                from
                    unidades u
                inner join inv_med_cod_forma_farmacologica f on
                    (u.unidad_id = f.cod_forma_farmacologica)
                where
                    f.estado = '1'
                order by
                    descripcion`;

        const query_0 = knex.raw(sql)
        console.log("listarUnidadMedida Query ---------------------------------- ", query_0.toString());
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarPresentacionComerc(){
        let sql = `select
                    presentacioncomercial_id as codigo,
                    descripcion
                from
                    inv_presentacioncomercial
                order by
                    descripcion;`;

        const query_0 = knex.raw(sql)
        // console.log("listarPresentacionComerc Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarClases(obj:any){
        
        let sql = `SELECT 
                    laboratorio_id as clase_id,
                    descripcion as dsc,
                    laboratorio_id || ' - ' || descripcion as descripcion
                FROM
                    inv_laboratorios
                    --where estado = '1'
                    --and grupo_id = '${obj.grupo_id}'
                --ORDER BY grupo_id,clase_id
                `;

        const query_0 = knex.raw(sql)
        // console.log("listarClases Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarSubClases(obj:any){

        // let sql = `select
        //             distinct(subclase_id)as subclase_id,
        //             descripcion as dsc,
        //             subclase_id || ' - ' || descripcion as descripcion
        //         from
        //             inv_subclases_inventarios
        //         where grupo_id = '${obj.grupo_id}'
        //         --and clase_id = '${obj.clase_id}';
        //         `;

        let sql = `select
                molecula_id as subclase_id,
                descripcion as dsc,
                molecula_id || ' - ' || descripcion as descripcion
            from
                inv_moleculas
            where
                estado = '1'
                and sw_medicamento = '${obj.swMedicamento}'`;

        const query_0 = knex.raw(sql)
        // console.log("listarSubClases Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarPerfilTerapeutico(){
        let sql = `select
                    cod_anatomofarmacologico as id,
                    descripcion as descrip,
                    codificacion_dian,
                    descripcion||'-'||cod_anatomofarmacologico as descripcion
                from
                    inv_med_cod_anatofarmacologico imca`
        
        const query_0 = knex.raw(sql)
        // console.log("listarPerfilTerapeutico Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarLogsProductos(obj:any){
        let sql = `SELECT DISTINCT ON (prod.inventario_producto_auditoria_id)
                    grp.grupo_id || ' ' ||grp.descripcion as Grupo,
                    cla.clase_id || ' ' || cla.descripcion as Clase,
                    sub.subclase_id || ' ' || sub.descripcion as Subclase,
                    prod.producto_id,
                    prod.codigo_cum,
                    prod.codigo_alterno,
                    prod.codigo_barras,
                    prod.descripcion,
                    prod.descripcion_abreviada,
                    CASE prod.sw_pos WHEN '0' THEN 'No' ELSE 'Si' END AS sw_pos,
                    CASE prod.cod_acuerdo228_id WHEN '' THEN '--' ELSE prod.cod_acuerdo228_id END AS cod_acuerdo228_id,
                    prod.contenido_unidad_venta as cantidad,
                    prod.cod_anatofarmacologico,
                    prod.mensaje_id,
                    prod.codigo_mindefensa,
                    prod.codigo_invima,
                    to_char(prod.vencimiento_codigo_invima, 'YYYY-MM-DD')as vencimiento_codigo_invima,
                    prod.porc_iva,
                    CASE prod.sw_generico WHEN '0' THEN 'No' ELSE 'Si' END AS sw_generico,
                    CASE prod.sw_venta_directa WHEN '0' THEN 'No' ELSE 'Si' END AS sw_venta_directa,
                    fab.descripcion as fabricante,
                    itri.descripcion as titular,
                    prod.cantidad as cantidad_p,
                    prod.cod_adm_presenta,
                    prod.dci_id,
                    CASE prod.sw_regulado WHEN '0' THEN 'No' ELSE 'Si' END AS sw_regulado,
                    CASE prod.rips_no_pos WHEN '' THEN '--' ELSE prod.rips_no_pos END AS rips_no_pos,
                    tp.pais,
                    un.descripcion AS descripcion_unidad,
                    pc.descripcion AS descripcion_presentacion_comercial,
                    mca.descripcion AS anatofarmacologico,
                    tippro.descripcion AS descripcion_tipo_producto,                              
                    trapro.descripcion AS descripcion_tratamiento_producto,
                    su.nombre AS usuario_modificador,
                    prod.fecha_modificacion,
                    to_char(prod.fecha_modificacion, 'YYYY-MM-DD HH24:MI:ss') as fecha_modificacion2,
                    prod.version
            FROM
                inv_grupos_inventarios grp 
                INNER JOIN inventarios_productos_auditoria prod ON (grp.grupo_id = prod.grupo_id)
                INNER JOIN inv_clases_inventarios cla ON (cla.grupo_id = prod.grupo_id)
                INNER JOIN inv_subclases_inventarios sub ON (sub.subclase_id = prod.subclase_id AND sub.clase_id = prod.clase_id AND sub.grupo_id = prod.grupo_id AND sub.clase_id = cla.clase_id)
                INNER JOIN inv_fabricantes fab ON (prod.fabricante_id = fab.fabricante_id)
                LEFT OUTER JOIN inv_titulares_reginvima itri ON (prod.titular_reginvima_id = itri.titular_reginvima_id)
                LEFT OUTER JOIN tipo_pais tp ON (prod.tipo_pais_id = tp.tipo_pais_id)
                LEFT OUTER JOIN unidades un ON (prod.unidad_id = un.unidad_id)
                LEFT OUTER JOIN inv_presentacioncomercial pc ON (prod.presentacioncomercial_id = pc.presentacioncomercial_id)
                LEFT OUTER JOIN inv_med_cod_anatofarmacologico mca ON (prod.cod_anatofarmacologico = mca.cod_anatomofarmacologico)
                LEFT OUTER JOIN inv_tipo_producto tippro ON (prod.tipo_producto_id = tippro.tipo_producto_id)                            
                LEFT OUTER JOIN inv_tratamientos_productos trapro ON (prod.tratamiento_id = trapro.tratamiento_id)
                INNER JOIN system_usuarios su ON (prod.usuario_id_modificador = su.usuario_id)
            WHERE
                prod.codigo_producto = :1
                order by prod.inventario_producto_auditoria_id desc , prod.fecha_modificacion desc`

        let parametros = {1: obj.codigo_producto}

        const query_0 = knex.raw(sql, parametros)
        console.log("listarLogsProductos Query ---------------------------------- ", query_0.toString());
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarPaises(){
        let sql = `select
                    tipo_pais_id as id,
                    pais as descripcion
                from
                    tipo_pais tp`;

        const query_0 = knex.raw(sql)
        // console.log("listarPaises Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarFabricante(){
        let sql = `select
                    f.fabricante_id as id,
                    descripcion,
                    tipo_pais_id
                from
                    inv_fabricantes f; `;

        const query_0 = knex.raw(sql)
        // console.log("listarFabricante Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarUnidadDosificacion(){
        let sql = `SELECT
                    '' as id,
                    unidad_dosificacion as descripcion
                FROM hc_unidades_dosificacion
                    ORDER BY unidad_dosificacion`;

        const query_0 = knex.raw(sql)
        // console.log("listarUnidadDosificacion Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarGruposClasificacion(obj:any){

        // console.log("listarGruposClasificacion ------------- ", obj);        

        let sqlAdd: any = ''

        if (!this.Global.isEmpty(obj.grupoId)) {
            sqlAdd = `where grupo_id ilike '%${obj.grupoId}%'`
        }else if(!this.Global.isEmpty(obj.descripcion)){
            sqlAdd = `where descripcion ilike '%${obj.descripcion}%'`
        }

        let sql = `SELECT 
                    grupo_id,
                    descripcion,
                    sw_medicamento
                from
                    inv_grupos_inventarios
                ${sqlAdd}
                    order by grupo_id;`;

        let parametros = {1: '%'+obj.grupoId+'%', 2: '%'+obj.descripcion+'%'}

        const query_0 = knex.raw(sql, parametros)
        // console.log("listarFabricante Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async insertGrupo(obj:any){
        // console.log("insertGrupo -------------------- ", obj);
        
        let sql = `INSERT INTO inv_grupos_inventarios (
                    grupo_id,
                    descripcion,
                    sw_medicamento)
                VALUES ('${obj.grupoId}', '${obj.descripcion}', '${obj.tipoProducto}')`

        // let parametros = {1: obj.grupoId, 2: obj.descripcion, 3: obj.tipoProducto}

        const query_0 = knex.raw(sql)
        // console.log("insertGrupo Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);        
    }

    async validaGrupo(obj:any){
        let sql = `select
                *
            from
                inv_grupos_inventarios
            where
            grupo_id = '${obj.grupoId}'`
                
        const query_0 = knex.raw(sql)
        // console.log("validaLaboratorio Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async insertFactorConversional(obj:any){        
        let sql = `SELECT * FROM hc_formulacion_factor_conversion 
                WHERE unidad_id = '${obj.codUnidad}' and codigo_producto = '${obj.codProducto}' and unidad_dosificacion = '${obj.dosificacion}'`


        const query_0 = knex.raw(sql)
        const result = await this.Global.rawSelectResponse(query_0);

        console.log("result fc ------------ ", result);

        if (result.payload.length <= 0) {
            
            let sql2 = `INSERT INTO hc_formulacion_factor_conversion (
                    codigo_producto, 
                    unidad_id, 
                    unidad_dosificacion, 
                    factor_conversion, 
                    usuario_id, 
                    fecha_registro) 
                VALUES (
                    '${obj.codProducto}', 
                    '${obj.codUnidad}', 
                    '${obj.dosificacion}', 
                    '${obj.factorConversion}', 
                    ${obj.usuarioId}, 
                    now())`
    
            
            
    
    
            const query_1 = knex.raw(sql2)
            // console.log("insertFactorConversional Query ---------------------------------- "/*, query_0.toString()*/);
            await this.Global.rawSelectResponse(query_1);

            return result
        }else{
            return result
        }        
    }

    async updateFactorConversional(obj:any){
        let sql = `update
                public.hc_formulacion_factor_conversion
            set
                factor_conversion = '${obj.factorConversion}',
                usuario_id = ${obj.usuarioId},
                fecha_registro = now()
            where
                codigo_producto = '${obj.codProducto}'
                and unidad_id = '${obj.codUnidad}'
                and unidad_dosificacion = '${obj.dosificacion}'`
            
        const query_0 = knex.raw(sql)
        // console.log("updateFactorConversional Query ---------------------------------- ", query_0.toString());
        return await this.Global.rawSelectResponse(query_0);
    }

    async eliminarFactorCon(obj:any){
        let sql = `DELETE FROM hc_formulacion_factor_conversion 
            WHERE codigo_producto = '${obj.codProducto}' And unidad_id = '${obj.codUnidad}' And unidad_dosificacion = '${obj.dosificacion}'`

        const query_0 = knex.raw(sql)
        // console.log("eliminarFactorCon Query ---------------------------------- ", query_0.toString());
        return await this.Global.rawSelectResponse(query_0);
    }

    async insertLaboratorio(obj:any){
        let sql = `INSERT INTO inv_laboratorios (
               laboratorio_id     ,
               descripcion     ,
               direccion     ,
               telefono     ,
               tipo_pais_id     ,
               estado,
               usuario_id )
        VALUES (
                '${obj.laboratorioId}',
                '${obj.descripcion}',
                '${obj.direccion}',
                '${obj.telefono}',
                '${obj.paisId}',
                '${obj.estado}',
                ${obj.usuarioId}
               )`

        const query_0 = knex.raw(sql)
        // console.log("insertLaboratorio Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async validaLaboratorio(obj:any){
        let sql = `select
                *
            from
                inv_laboratorios
            where
                laboratorio_id = '${obj.laboratorioId}'`
                
        const query_0 = knex.raw(sql)
        // console.log("validaLaboratorio Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async insertSubclaseMolecula(obj:any){
        let sql = `INSERT INTO inv_moleculas (
                    molecula_id,
                    descripcion,
                    sw_medicamento,
                    estado,
                    usuario_id)
                VALUES (:1, :2, :3, :4, :5)`

        let sql1 = `INSERT INTO inv_med_cod_principios_activos (
                    cod_principio_activo,descripcion )
                VALUES (:1, :2)`

        // let parametros = {1: obj.grupoId, 2: obj.claseId, 3: obj.subclaseId, 4: obj.descripcion, 5: obj.moleculaId, 6: '1'}
        let parametros = {1: obj.moleculaId, 2: obj.descripcion, 3: '1', 4: '1', 5: obj.usuarioId}

        const query_0 = knex.raw(sql, parametros)
        const query_1 = knex.raw(sql1, parametros)
        // console.log("insertSubclaseMolecula Query ---------------------------------- "/*, query_0.toString()*/);
        const result1 = await this.Global.rawSelectResponse(query_0);
        if (result1.error == false) {
            const result2 = await this.Global.rawSelectResponse(query_1);
            if (result1.error == false) {
                return result2
            }else {
                return {error: true, payload: {}}
            }
        }else{
            return {error: true, payload: {}}
        }
    }

    async validaSubClaseMolecula(obj:any){
        let sql = `select
                    *
                from
                    inv_moleculas
                where
                    molecula_id = '${obj.moleculaId}'`
                
        const query_0 = knex.raw(sql)
        // console.log("validaLaboratorio Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async insertSubclaseInsumo(obj:any){
        let sql = `INSERT INTO inv_moleculas (
                    molecula_id,
                    descripcion,
                    sw_medicamento,
                    estado,
                    usuario_id)
                VALUES (:1, :2, :3, :4, :5)`

        let sql1 = `INSERT INTO inv_med_cod_principios_activos (
                    cod_principio_activo,descripcion )
                VALUES (:1, :2)`

        // let parametros = {1: obj.grupoId, 2: obj.claseId, 3: obj.subclaseId, 4: obj.descripcion, 5: obj.moleculaId, 6: '0'}
        let parametros = {1: obj.moleculaId, 2: obj.descripcion, 3: '0', 4: '1', 5: obj.usuarioId}

        const query_0 = knex.raw(sql, parametros)
        const query_1 = knex.raw(sql1, parametros)
        // console.log("insertSubclaseInsumo Query ---------------------------------- "/*, query_0.toString()*/);
        const result1 = await this.Global.rawSelectResponse(query_0);
        if (result1.error == false) {
            const result2 = await this.Global.rawSelectResponse(query_1);
            if (result1.error == false) {
                return result2
            }else {
                return {error: true, payload: {}}
            }
        }else{
            return {error: true, payload: {}}
        }
    }    

    async listarLaboratoriosClase(obj:any){

        let sqlAdd: any = ''

        if (!this.Global.isEmpty(obj.laboratorioId)) {
            sqlAdd = `AND lab.laboratorio_id ilike '%${obj.laboratorioId}%'`
        }else if(!this.Global.isEmpty(obj.descripcion)){
            sqlAdd = `And lab.descripcion ilike '%${obj.descripcion}%'`
        }

        let sql = `Select 
                    lab.laboratorio_id,
                    lab.descripcion,
                    lab.direccion,
                    lab.telefono,
                    lab.tipo_pais_id,
                    pa.pais,
                    lab.estado
                from 
                    inv_laboratorios lab,
                    tipo_pais pa
                    Where lab.laboratorio_id = lab.laboratorio_id
                    AND lab.tipo_pais_id = pa.tipo_pais_id
                    ${sqlAdd}
                    ORDER BY lab.descripcion`

        let parametros = {1: obj.laboratorioId, 2: '%'+obj.descripcion+'%'}

        const query_0 = knex.raw(sql, parametros)
        // console.log("listarLaboratoriosClase Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);        
    }

    async listarMoleculaSubclase(obj:any){

        let sqlAdd: any = ''

        if (!this.Global.isEmpty(obj.moleculaId)) {
            sqlAdd = `and mol.molecula_id ilike '%${obj.moleculaId}%'`
        }else if(!this.Global.isEmpty(obj.descripcion)){
            sqlAdd = `and mol.descripcion ilike '%${obj.descripcion}%'`
        }

        let sql = `select
                    mol.molecula_id,
                    mol.descripcion,
                    mol.estado
                from
                    inv_moleculas mol
                    where sw_medicamento = '1'
                    ${sqlAdd}`

        let parametros = {1: '%'+obj.moleculaId+'%', 2: '%'+obj.descripcion+'%'}

        const query_0 = knex.raw(sql, parametros)
        // console.log("listarLaboratoriosClase Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarInsumosSubclase(obj:any){

        let sqlAdd: any = ''

        if (!this.Global.isEmpty(obj.insumoId)) {
            sqlAdd += `and mol.molecula_id ilike '%${obj.insumoId}%'`
        }else if(!this.Global.isEmpty(obj.descripcion)){
            sqlAdd += `and mol.descripcion ilike '%${obj.descripcion}%'`
        }

        let sql = `SELECT	
                mol.molecula_id,
                mol.descripcion, 
                mol.concentracion,
                mol.unidad_medida_medicamento_id,
                mol.estado        
            FROM		
                inv_moleculas mol
            WHERE sw_medicamento = '0'
                ${sqlAdd}`

        let parametros = {1: '%'+obj.insumoId+'%', 2: '%'+obj.descripcion+'%'}

        const query_0 = knex.raw(sql, parametros)
        // console.log("listarInsumosSubclase Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarConsecutivoProducto(obj:any){
        let sql = `select
            inv_mostrar_serial('${obj.grupoId}','${obj.claseId}','${obj.subClaseId}') as consecutivo_id`

        // let parametros = {1: '%'+obj.insumoId+'%', 2: '%'+obj.descripcion+'%'}

        const query_0 = knex.raw(sql)
        // console.log("listarConsecutivoProducto Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async validarFabricante(obj:any){
        let sql = `SELECT
                fabricante_id as id,
                descripcion,
                registro_invima,
                tipo_pais_id
            FROM
                inv_fabricantes
            WHERE descripcion ILIKE '${obj.nombreLab}'`
        
        const query_0 = knex.raw(sql)
        // console.log("validarFabricante Query ---------------------------------- "/*, query_0.toString()*/);        
        return await this.Global.rawSelectResponse(query_0)
    }

    async listarIdFabricante(){
        let sql = `select max(fabricante_id) + 1 as id from inv_fabricantes`

        const query_0 = knex.raw(sql)
        // console.log("listarIdFabricante Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async insertFabricante(obj:any){
        let sql = `INSERT INTO
                inv_fabricantes (fabricante_id,
                descripcion,
                registro_invima,
                tipo_pais_id)
            values(${obj.fabricanteId}, '${obj.descripcion}', '${obj.regInvima}', '${obj.paisId}');`

        const query_0 = knex.raw(sql)
        // console.log("insertFabricante Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarViasAdministracion(obj:any){
        let sql = `select
                viad.via_administracion_id as id,
                viad.nombre as descripcion
            from
                hc_vias_administracion viad
            --where
            --    viad.via_administracion_id not in 
                --(
                --    select
                --        viadp.via_administracion_id
                --    from
                --        inv_medicamentos_vias_administracion viadp
                --    where
                --        viadp.codigo_medicamento = '${obj.codProducto}')
            order by
                viad.nombre`

        const query_0 = knex.raw(sql)
        // console.log("listarViasAdministracion Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarTitularInvima(){
        let sql = `select
                titular_reginvima_id as id,
                descripcion
            from
                inv_titulares_reginvima`

        const query_0 = knex.raw(sql)
        // console.log("listarTitularInvima Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarTipoProducto(){
        let sql = `select
                tp.tipo_producto_id as id,
                descripcion
            from
                inv_tipo_producto tp`

        const query_0 = knex.raw(sql)
        // console.log("listarTipoProducto Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarTratamientosEspci(){
        let sql = `select
                it.tratamiento_id as id,
                descripcion
            from
                inv_tratamientos_productos it`

        const query_0 = knex.raw(sql)
        // console.log("listarTratamientosEspci Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarEstadoInvima(){
        let sql = `select
                id,
                estado as descripcion
            from
                estados_invima ei`

        const query_0 = knex.raw(sql)
        // console.log("listarEstadoInvima Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarCUNSCP(obj:any){

        console.log("listarCUNSCP ---------------------- ", obj);

        let sqlAdd = ``

        if (obj.terminoBusqueda.includes("-")) {
            sqlAdd = `and cbs.codigo = '${obj.terminoBusqueda}'`
        } else {
            sqlAdd = `and cbs.descripcion ilike '%${obj.terminoBusqueda}%'`
        }
        
        let sql = `select
                cbs.codigo as id,
                --cbs.descripcion as dscrpcion,
                cbs.descripcion || '-' || cbs.codigo as descripcion
            from
                inv_codificacion_bienes_servicios cbs
            where
                estado = '1'
                ${sqlAdd}
            order by
                descripcion`

        const query_0 = knex.raw(sql)
        // console.log("listarCUNSCP Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarDatosCUNSCP(obj:any){
        let sql = `select
                cbs.codigo as id,
                cbs.descripcion as dscrpcion,
                cbs.descripcion || '-' || cbs.codigo as descripcion
            from
                inv_codificacion_bienes_servicios cbs
            where
                estado = '1'
                and cbs.codigo = '${obj}'
            order by
                descripcion`

        const query_0 = knex.raw(sql)
        // console.log("listarDatosCUNSCP Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarPrincipiosActivos(){
        let sql = `select
                pa.cod_principio_activo,
                pa.descripcion as dscp,
                pa.cod_principio_activo || ' - ' || pa.descripcion as descripcion 
            from
                inv_med_cod_principios_activos pa
            order by
                pa.cod_principio_activo`

        const query_0 = knex.raw(sql)
        // console.log("listarPrincipiosActivos Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async actualizaSubcalseMolecula(obj:any){
        let parametros = {1: 'now()'}

        let sql = `UPDATE inv_moleculas
                SET  descripcion = '${obj.descripcion}',
                        molecula_id = '${obj.moleculaId}',
                        usuario_id = ${obj.usuarioId},
                        fecha_registro = :1
                Where molecula_id = '${obj.moleculaIdOld}'
                and sw_medicamento = '1'`
        const query_0 = knex.raw(sql, parametros)
        // console.log("actualizaSubcalseMolecula Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0); 
    }

    async actualizaSubcalseInsumos(obj:any){
        let parametros = {1: 'now()'}

        let sql = `UPDATE inv_moleculas
                SET  descripcion = '${obj.descripcion}',
                        molecula_id = '${obj.insumoId}',
                        usuario_id = ${obj.usuarioId},
                        fecha_registro = :1
                Where molecula_id = '${obj.insumoIdOld}'
                and sw_medicamento = '0'`
        const query_0 = knex.raw(sql, parametros)
        // console.log("actualizaSubcalseInsumos Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0); 
    }

    async actualizaClaseLaboratorio(obj:any){
        let sql = `UPDATE inv_laboratorios 
        SET descripcion = '${obj.descripcion}',
               telefono = '${obj.telefono}',
               direccion = '${obj.direccion}', 
               tipo_pais_id  = '${obj.paisId}', 
               usuario_id  = ${obj.usuarioId}, 
               fecha_registro  = now() 
         Where 
        laboratorio_id = '${obj.laboratorioId}'`

        let sql2 = `UPDATE inv_fabricantes SET descripcion='${obj.descripcion}' WHERE descripcion='${obj.descripcionOld}'`

        const query_0 = knex.raw(sql)
        const query_1 = knex.raw(sql2)
        // console.log("actualizaSubcalseMolecula Query ---------------------------------- "/*, query_0.toString()*/);
        await this.Global.rawSelectResponse(query_1)
        return await this.Global.rawSelectResponse(query_0); 
    }
    
    async actualizaEstadoSubclase(obj:any){
        let sql = `UPDATE inv_moleculas
            SET estado = '${obj.estado}'
            where molecula_id = '${obj.codigoId}'
            and sw_medicamento = '${obj.tipoDato}'`
    
        const query_0 = knex.raw(sql)
        // console.log("actualizaEstadoSubclase Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0); 
    }
    
    async actualizaEstadoLaboratorio(obj:any){
        let sql = `UPDATE inv_laboratorios
            SET estado = '${obj.estado}'
            where laboratorio_id = '${obj.codigoId}'`
    
        const query_0 = knex.raw(sql)
        // console.log("actualizaEstadoLaboratorio Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0); 
    }
    
    async actualizaGrupo(obj:any){
        let sql = `UPDATE inv_grupos_inventarios
            SET descripcion = '${obj.descripcion}'
            where grupo_id = '${obj.grupoId}'`
    
        const query_0 = knex.raw(sql)
        // console.log("actualizaGrupo Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0); 
    }
    
    async eliminarGrupo(obj:any){

        let sql = `DELETE FROM inv_grupos_inventarios 
                WHERE grupo_id = '${obj.grupo_id}'`
    
        const query_0 = knex.raw(sql)
        // console.log("eliminarGrupo Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0); 
    }   
    
    async insertMedicamento(obj:any, transaccion:any = null){

        let sql = `INSERT INTO medicamentos (
        codigo_medicamento, 
        descripcion_alerta, 
        sw_farmacovigilancia,
        sw_fotosensible,
        cod_anatomofarmacologico,
        cod_principio_activo,
        cod_forma_farmacologica,
        sw_pos,
        codigo_cum,
        dias_previos_vencimiento,
        sw_liquidos_electrolitos,
        sw_uso_controlado,
        sw_antibiotico,
        sw_refrigerado,
        sw_alimento_parenteral,
        unidad_medida_medicamento_id,
        sw_alimento_enteral,
        concentracion_forma_farmacologica,
        usuario_id 
        )
        VALUES (
         '${obj.codProducto}',
         '${obj.descpAlerta}',
         '${obj.farmacoVigilancia}',
         '${obj.swManejoLuz}',
         '${obj.codAnatoFarmacologico}',
         '${obj.codPrincipioActivo}',
         '${obj.codFormaFarmacologica}',
         '${obj.productoPos}',
         '${obj.codCum}',
         ${obj.diasVencimiento},
         '${obj.electrolitos}',
         '${obj.swUsoControlado}',
         '${obj.swAntibiotico}',
         '${obj.swRefrigerado}',
         '${obj.swAlimentoParental}',
         '${obj.codFormaFarmacologica}',
         '${obj.alimentoEteral}',
         '${obj.concentracion}',
         ${obj.usuarioId}
        );`
        
        const query_0 = knex.raw(sql)
        // console.log("insertMedicamento Query ---------------------------------- "/*, query_0.toString()*/);
        if (transaccion)
        query_0.transacting(transaccion);
        return await this.Global.rawSelectResponse(query_0, true, transaccion);
    }    

    async insertInsumo(obj:any, transaccion:any = null){

        console.log("insertInsumo query  ------------------- ", obj);
        

        let sqlAdd: any = ''
        let sqlAdd1: any = ''
        let iva: any

        if (obj.iva == '' || obj.iva == undefined) {
            iva = 0
        }else{
            iva = obj.iva
        }

        if(obj.codSisdis == '0'){
            sqlAdd = ":1 ";
        }else{
            sqlAdd = null
        }       

        if(obj.codSisdis == '1'){
            sqlAdd1 = ":2 "
        }else{
            sqlAdd1 = null
        }

        let codigo_barras: string = obj.codBarras;
        codigo_barras = codigo_barras.replace(/'/g, "-");


        let sql = `INSERT INTO inventarios_productos (
               grupo_id, 
               clase_id, 
               subclase_id,
               producto_id,
               descripcion,
               descripcion_abreviada,
               codigo_producto,
               codigo_cum,
               codigo_alterno,
               codigo_barras,
               fabricante_id,
               sw_pos,
               cod_acuerdo228_id,
               unidad_id,
               contenido_unidad_venta,
               cod_anatofarmacologico,
               mensaje_id,
               codigo_mindefensa,
               codigo_invima,
               vencimiento_codigo_invima,
               titular_reginvima_id,
               porc_iva,
               sw_generico,
               sw_venta_directa,
               tipo_pais_id,
               tipo_producto_id,
               presentacioncomercial_id,
               cantidad,
               tratamiento_id,
               usuario_id,
               cod_adm_presenta,
               dci_id,
               estado_unico,
               cod_forma_farmacologica,
               sw_solicita_autorizacion, 
               sw_regulado, 
               rips_no_pos, 
               tipo_riesgo_id, 
		       estado_invima,
               cod_unspsc,        
               sw_sisdis,
               codigo_sisdis,
               cantidad_blister,
               codigo_fofo
               ) 
        VALUES ( 
                '${obj.grupoId}',
                '${obj.claseId}',
                '${obj.subClaseId}',
                '${obj.consecutivo}',
                '${obj.descripcion}',
                '${obj.descripcionAbrv}',
                '${obj.codProducto}',
                '${obj.codCum}',
                ${sqlAdd} ,
                '${obj.codBarras}' ,
                '${obj.fabricanteId}',
                '${obj.productoPos}',
                '${obj.acuerdoPos}',
                '${obj.unidadMedidaId}',
                '${obj.cantidadUnidMed}',
                '${obj.perfilTeraId}',
                '${obj.codMensaje}',
                '${obj.codMinDefensa}', 
                '${obj.codRegInvima}',
                '${obj.fechaRegInvima}',
                '${obj.titularRegInvimaId}',
                ${iva},
                '${obj.generico}',
                '${obj.ventaDirecta}',
                '${obj.paisId}',
                '${obj.tipoProductoId}',
                '${obj.presentacionComerId}',
                '${obj.cantidadComerc}',
                ${obj.tratamientoEspecId},
                ${obj.usuarioId},
                '${obj.codAdminPresenId}', 
                '${obj.dci}',
                '0',
                '${obj.unidadMedidaId}',
                ' ',
                '${obj.regulado}',
                '${obj.ripsNoPos}',
                '${obj.tipoRiesgoId}',
		        ${obj.estadoInvimaId},
                '${obj.codUnspscId}',
                '${obj.codSisdis}',
                ${sqlAdd1} ,
                '${obj.cantidadBlister}',
                '${obj.codFofo}')`

        let parametros = {1: obj.codIum, 2: obj.codigoSISDIS}

        const query_0 = knex.raw(sql,parametros)
        console.log("insertInsumo Query ---------------------------------- "/*, query_0.toString()*/);
        if (transaccion)
        query_0.transacting(transaccion);
        return await this.Global.rawSelectResponse(query_0, true, transaccion);
    }
        
    async asignarClaseGrupo(obj:any, transaccion:any = null){

        let sql = `INSERT INTO inv_clases_inventarios (
                grupo_id     ,
                clase_id     ,
                descripcion     ,
                laboratorio_id  ,
                sw_tipo_empresa  )
            VALUES (
                '${obj.grupoId}',
                '${obj.claseId}',
                '${obj.claseDescr}',
                '${obj.claseId}',
                '${obj.swTipoEmpresa}')`
        
        const query_0 = knex.raw(sql)
        console.log("asignarClaseGrupo Query ---------------------------------- ", query_0.toString());
        if (transaccion)
        query_0.transacting(transaccion);
        return await this.Global.rawSelectResponse(query_0, true, transaccion);
    }

    async validaAsignaClase(obj:any, transaccion:any = null){
        let sql = `select
                *
            from
                inv_clases_inventarios i
            where
                grupo_id = '${obj.grupoId}'
                and clase_id = '${obj.claseId}'`;

        const query_0 = knex.raw(sql)
        console.log("validaAsignaClase Query ---------------------------------- ", query_0.toString());
        return await this.Global.rawSelectResponse(query_0); 
    }

    async asignarSubclaseClase(obj:any, transaccion:any = null){

        let sql = `INSERT INTO inv_subclases_inventarios (
                grupo_id     ,
                clase_id     ,
                subclase_id     ,
                descripcion  ,
                molecula_id  )
            VALUES (
                '${obj.grupoId}',
                '${obj.claseId}',
                '${obj.subClaseId}',
                '${obj.subClaseDescr}',
                '${obj.subClaseId}')`
        
        const query_0 = knex.raw(sql)
        console.log("asignarSubclaseClase Query ---------------------------------- ", query_0.toString());
        // return await this.Global.rawSelectResponse(query_0); 
        if (transaccion)
        query_0.transacting(transaccion);
        return await this.Global.rawSelectResponse(query_0, true, transaccion);
    }

    
    async validaAsignaSubclase(obj:any, transaccion:any = null){
        let sql = `select
                *
            from
                	inv_subclases_inventarios i
            where
                grupo_id = '${obj.grupoId}'
                and clase_id = '${obj.claseId}'
                and subclase_id = '${obj.subClaseId}'`;

        const query_0 = knex.raw(sql)
        console.log("validaAsignaSubclase Query ---------------------------------- ", query_0.toString());
        return await this.Global.rawSelectResponse(query_0); 
    }


    async actualizaInsumo(obj:any, transaccion:any = null){
        let sqlAdd: any = ''
        let sqlAdd1: any = ''
        let claseF: any
        let subClaseF: any
        let codProductoF: any
        let consecutivoF: any
        let ripsNoPos: any

        if (obj.ripsNoPos === null) {
            ripsNoPos = ''
        }else{
            ripsNoPos = obj.ripsNoPos
        }

        // console.log("transaccion ----------------------- ", transaccion );
        

        if(obj.codSisdis == '0'){
            if (obj.codIum == '' || obj.codIum == undefined) {
                sqlAdd = "00000000"
            }else{
                sqlAdd = ":1 ";
            }
        }else{
            sqlAdd = null
        }                

        if(obj.codSisdis == '1'){
            if (obj.codigoSISDIS == '' || obj.codigoSISDIS == undefined) {
                sqlAdd1 = "0"
            }else{
                sqlAdd1 = ":2 "
            }
            
        }else{
            sqlAdd1 = null
        }

        let codigo_barras: string = obj.codBarras;
        codigo_barras = codigo_barras.replace(/'/g, "-");


        if (obj.claseId == obj.claseIdOld) {
            claseF = obj.claseId
        }else{
            claseF = obj.claseIdOld
        }

        if (obj.subclaseId == obj.subClaseIdOld) {
            subClaseF = obj.subclaseId
        }else{
            subClaseF = obj.subClaseIdOld
        }

        if (obj.codProducto == obj.codProductoOld) {
            codProductoF = obj.codProducto
        }else{
            codProductoF = obj.codProductoOld
        }


        let sql = `UPDATE inventarios_productos
        SET
            grupo_id = '${obj.grupoId}',
            clase_id = '${obj.claseId}',
            subclase_id = '${obj.subClaseId}',
            descripcion = '${obj.descripcion}',
            descripcion_abreviada = '${obj.descripcionAbrv}',
            codigo_producto = '${obj.codProducto}',
            codigo_cum = '${obj.codCum}',
            codigo_alterno = ${sqlAdd},
            codigo_barras = '${obj.codBarras}',
            fabricante_id = '${obj.fabricanteId}',
            sw_pos = '${obj.productoPos}',
            cod_acuerdo228_id = '${obj.acuerdoPos}',
            unidad_id = '${obj.unidadMedidaId}',
            contenido_unidad_venta = '${obj.cantidadUnidMed}',
            cod_anatofarmacologico = '${obj.perfilTeraId}',
            mensaje_id = '${obj.codMensaje}',
            codigo_mindefensa = '${obj.codMinDefensa}',
            codigo_invima = '${obj.codRegInvima}',
            vencimiento_codigo_invima = '${obj.fechaRegInvima}',
            titular_reginvima_id = '${obj.titularRegInvimaId}',
            porc_iva = '${obj.iva}',
            sw_generico = '${obj.generico}',
            sw_venta_directa = '${obj.ventaDirecta}',
            tipo_pais_id = '${obj.paisId}',
            tipo_producto_id = '${obj.tipoProductoId}',
            presentacioncomercial_id = '${obj.presentacionComerId}',
            cantidad = '${obj.cantidadComerc}',
            tratamiento_id = ${obj.tratamientoEspecId},
            usuario_id = ${obj.usuarioId},
            --cod_adm_presenta = '${obj.codAdminPresenId}',
            dci_id = '${obj.dci}',
            estado_unico = '0',
            cod_forma_farmacologica = '${obj.unidadMedidaId}',
            sw_solicita_autorizacion = ' ',
            sw_regulado = '${obj.regulado}',
            rips_no_pos = '${ripsNoPos}',
            tipo_riesgo_id = '${obj.tipoRiesgoId}',
            estado_invima = ${obj.estadoInvimaId},
            cod_unspsc = '${obj.codUnspscId}',
            sw_sisdis = '${obj.codSisdis}',
            codigo_sisdis = ${sqlAdd1},
            cantidad_blister = '${obj.cantidadBlister}',
            codigo_fofo = '${obj.codFofo}',
            cod_adm_presenta = '${obj.codConcentracion}'
        WHERE
            grupo_id = '${obj.grupoId}'
            AND clase_id = '${claseF}'
            AND subclase_id = '${subClaseF}'
            AND codigo_producto = '${codProductoF}'`

        let parametros = {1: obj.codIum, 2: obj.codigoSISDIS}

        const query_0 = knex.raw(sql,parametros)
        console.log("actualizaProducto Query ---------------------------------- ", query_0.toString());
        // return await this.Global.rawSelectResponse(query_0);
        if (transaccion)
        query_0.transacting(transaccion);
        return await this.Global.rawSelectResponse(query_0, true, transaccion);
    }

    async insertAuditoria(obj:any, version: any, transaccion:any = null){
        let sql = `SELECT guardar_auditoria_inventarios_productos('${obj.codProducto}', ${obj.usuarioId}, '${version}')`

        // const query_0 = knex.raw(sql)
        // return await this.Global.rawSelectResponse(query_0);
        // if (transaccion)
        // query_0.transacting(transaccion);
        
        const query_0 = knex.raw(sql)
        console.log("insertAuditoria Query ---------------------------------- ", query_0.toString());
        return await this.Global.rawSelectResponse(query_0); 
        // return await this.Global.rawSelectResponse(query_0, true, transaccion);
    }

    async insertAuditoriaMedicamento(obj:any, version: any, transaccion:any = null){
        let sql = `SELECT guardar_auditoria_medicamentos('${obj.codProducto}', ${obj.usuarioId}, '${version}')`

        // const query_0 = knex.raw(sql)
        // return await this.Global.rawSelectResponse(query_0);
        // if (transaccion)
        // query_0.transacting(transaccion);
        
        const query_0 = knex.raw(sql)
        console.log("insertAuditoriaMedicamento Query ---------------------------------- ", query_0.toString());
        return await this.Global.rawSelectResponse(query_0); 
        // return await this.Global.rawSelectResponse(query_0, true, transaccion);
    }

    async insertMedicamentoPro(obj:any, transaccion:any = null){ //Inserta en medicamentos en tabla inventarios productos
        let sqlAdd: any = ''
        let sqlAdd1: any = ''
        let iva: any

        if (obj.iva == '' || obj.iva == undefined) {
            iva = 0
        }else{
            iva = obj.iva
        }

        if(obj.codSisdis == '0'){
            sqlAdd = ":1 ";
        }else{
            sqlAdd = null
        }

                

        if(obj.codSisdis == '1'){
            sqlAdd1 = ":2 "
        }else{
            sqlAdd1 = null
        }

        let codigo_barras: string = obj.codBarras;
        codigo_barras = codigo_barras.replace(/'/g, "-");


        let sql = `INSERT INTO inventarios_productos (
               grupo_id, 
               clase_id, 
               subclase_id,
               producto_id,
               descripcion,
               descripcion_abreviada,
               codigo_producto,
               codigo_barras,
               unidad_id,
               contenido_unidad_venta,
               mensaje_id,
               codigo_mindefensa,
               porc_iva,
               sw_generico,
               sw_venta_directa,
               tipo_pais_id,
               tipo_producto_id,
               presentacioncomercial_id,
               cantidad,
               tratamiento_id,
               usuario_id,
               cod_adm_presenta,
               dci_id,
               cod_forma_farmacologica,
               cantidad_blister,
               fabricante_id
               ) 
        VALUES ( 
                '${obj.grupoId}',
                '${obj.claseId}',
                '${obj.subClaseId}',
                '${obj.consecutivo}',
                '${obj.descripcion}',
                '${obj.descripcionAbrv}',
                '${obj.codProducto}',
                '${obj.codBarras}' ,
                '${obj.unidadMedidaId}',
                '${obj.cantidadUnidMed}',
                '${obj.codMensaje}',
                '${obj.codMinDefensa}', 
                ${iva},
                '${obj.generico}',
                '${obj.ventaDirecta}',
                '${obj.paisId}',
                '${obj.tipoProductoId}',
                '${obj.presentacionComerId}',
                '${obj.cantidadComerc}',
                ${obj.tratamientoEspecId},
                ${obj.usuarioId},
                '${obj.codAdminPresenId}', 
                '${obj.dci}',
                '${obj.unidadMedidaId}',
                '${obj.cantidadBlister}',
                ${obj.fabricanteId}
                )`

        // let parametros = {1: obj.codIum, 2: "'"+obj.codigoSISDIS+"'"}

        const query_0 = knex.raw(sql)
        console.log("insertMedicamentoPro Query ---------------------------------- ", query_0.toString());
        if (transaccion)
        query_0.transacting(transaccion);
        return await this.Global.rawSelectResponse(query_0, true, transaccion);
    }

    async actualizaMedicamento(obj:any, transaccion:any = null){

        let claseF: any
        let subClaseF: any
        let codProductoF: any

        if (obj.claseId == obj.claseIdOld) {
            claseF = obj.claseId
        }else{
            claseF = obj.claseIdOld
        }

        if (obj.subclaseId == obj.subClaseIdOld) {
            subClaseF = obj.subclaseId
        }else{
            subClaseF = obj.subClaseIdOld
        }

        if (obj.codProducto == obj.codProductoOld) {
            codProductoF = obj.codProducto
        }else{
            codProductoF = obj.codProductoOld
        }

        let sql = `UPDATE medicamentos SET
                descripcion_alerta = '${obj.descpAlerta}',
                sw_farmacovigilancia = '${obj.farmacoVigilancia}',
                sw_fotosensible = '${obj.swManejoLuz}',
                cod_anatomofarmacologico = '${obj.codAnatoFarmacologico}',
                cod_principio_activo = '${obj.codPrincipioActivo}',
                cod_forma_farmacologica = '${obj.unidadMedidaId}',
                sw_pos = '${obj.productoPos}',
                codigo_cum = '${obj.codCum}',
                dias_previos_vencimiento = '${obj.diasVencimiento}',
                sw_liquidos_electrolitos = '${obj.electrolitos}',
                sw_uso_controlado = '${obj.swUsoControlado}',
                sw_antibiotico = '${obj.swAntibiotico}',
                sw_refrigerado = '${obj.swRefrigerado}',
                sw_alimento_parenteral = '${obj.swAlimentoParental}',
                unidad_medida_medicamento_id = '${obj.unidadMedidaId}',
                sw_alimento_enteral = '${obj.alimentoEteral}',
                concentracion_forma_farmacologica = '${obj.concentracion}',                
                usuario_id = ${obj.usuarioId}
            WHERE codigo_medicamento = '${codProductoF}'`

        const query_0 = knex.raw(sql)
        console.log("actualizaMedicamento Query ---------------------------------- "/*, query_0.toString()*/);
        if (transaccion)
        query_0.transacting(transaccion);
        return await this.Global.rawSelectResponse(query_0, true, transaccion);
    }

    async insertViasAdministracion(obj:any, transaccion:any = null){

        let params = obj
        let lengthDatos = params.viasAdministracion.length        
        let count = 0
        let item: any

        while (count <= lengthDatos) {
            let llave = Object.keys(params.viasAdministracion)[count];
            item = params.viasAdministracion[llave];
            count++

            let sqlValida = `SELECT * FROM inv_medicamentos_vias_administracion 
                WHERE codigo_medicamento = '${params.codProducto}' 
                    AND via_administracion_id = '${item.id}'`
            
            const query_v = knex.raw(sqlValida)
            let resultValida = await this.Global.rawSelectResponse(query_v)

            if (!resultValida.error) {
                if (resultValida.payload.length <= 0) {                    
                    let sql = `INSERT INTO inv_medicamentos_vias_administracion (
                        codigo_medicamento,
                        via_administracion_id
                    ) VALUES (
                        '${params.codProducto}',
                        '${item.id}')`
        
                    const query_0 = knex.raw(sql)
                    console.log("insertViasAdministracion Query ---------------------------------- "/*, query_0.toString()*/);
                    query_0.transacting(transaccion);
                    let resultado = await this.Global.rawSelectResponse(query_0, true, transaccion);
                    if (resultado.error) {
                        return {error: true}
                    }else{
                        this.result =  resultado
                    }                
                }else{
                    this.result = {error: false, payload: {rowCount: 1}}
                }
            }

            if(count == lengthDatos){
                return this.result
            }
        }
    }

    async validaViasAdmin(obj:any, ids:any){

        console.log("pruebas ------------------------------- ", ids.length);

        if (ids.length > 1) {
            // Agregar comillas a cada elemento del arreglo
            ids = ids.map(dato => `'${dato}'`);

            // Crear la cadena de texto separada por comas
            const cadena: string = ids.join(', ');
          
            // Agregar la cadena en la consulta SQL
            const sql: string = `SELECT * FROM inv_medicamentos_vias_administracion 
              WHERE codigo_medicamento = '${obj.codProducto}' 
              AND via_administracion_id NOT IN (${cadena})`;

            const query_0 = knex.raw(sql)
            console.log("validaViasAdmin Query if ---------------------------------- ", query_0.toString());
            return await this.Global.rawSelectResponse(query_0);
          
        } else {
            const sql: string = `SELECT * FROM inv_medicamentos_vias_administracion 
              WHERE codigo_medicamento = '${obj.codProducto}' 
              AND via_administracion_id NOT IN ('${ids}')`;
          
            const query_0 = knex.raw(sql)
            console.log("validaViasAdmin Query else ---------------------------------- ", query_0.toString());
            return await this.Global.rawSelectResponse(query_0);
        }
    }

    async eliminarViasAdminXProducto(obj:any, ids:any, transaccion:any = null){

        if (ids != undefined || ids != '') {
            
            let sql = `DELETE FROM inv_medicamentos_vias_administracion WHERE codigo_medicamento = '${obj.codProducto}' and via_administracion_id = '${ids.via_administracion_id}'`
    
            const query_0 = knex.raw(sql)
            console.log("eliminarViasAdminXProducto Query ---------------------------------- "/*, query_0.toString()*/);
            if (transaccion)
            query_0.transacting(transaccion);
            return await this.Global.rawSelectResponse(query_0);
        }else{
            return {error: false, payload: {rowCount: 1}}
        }

    }

    async asignar(tabla, obj, codProducto, campos, valida, transaccion:any = null){

        console.log("asignar -------------------- ",obj);

        let params = obj
        let lengthDatos = params.length
        let count = 0
        let item: any

        while (count <= lengthDatos) {

            item = params[count];
            count++

            let codXProducto = codProducto+item.value

            let sqlValida = `select * from ${tabla} where ${valida} = '${codXProducto}'`
            
            const query_v = knex.raw(sqlValida)
            let resultValida = await this.Global.rawSelectResponse(query_v)
            if (!resultValida.error) {
                if (resultValida.payload.length <= 0) {
                    
                    let sql = `INSERT INTO 
                        ${tabla}
                    (${campos}) VALUES('${codXProducto}', '${codProducto}', '${item.value}')`
        
                    const query_0 = knex.raw(sql)
                    console.log("asignar insert Query ---------------------------------- "/*, query_0.toString()*/);
                    query_0.transacting(transaccion);
                    let resultado = await this.Global.rawSelectResponse(query_0, true, transaccion)
                    if (resultado.error) {
                        return {error: true}
                    }else{
                        this.result =  resultado
                    }  
                }else{
                    this.result = {error: false, payload: {rowCount: 1}}
                }
            }           

            if(count == lengthDatos){
                return this.result
            }
        }
    }

    async borrar(tabla, obj, codProducto, campos, valida, transaccion:any = null){

        console.log("borrar -------------------- ",obj);

        let params = obj
        let lengthDatos = params.length
        let count = 0
        let item: any

        while (count < lengthDatos) {
            
            item = params[count];
            count++

            let codXProducto = codProducto+item.evaluacion_visual_id

            let sqlValida = `select * from ${tabla} where ${valida} = '${codXProducto}'`
            
            const query_v = knex.raw(sqlValida)
            let resultValida = await this.Global.rawSelectResponse(query_v)
            if (!resultValida.error) {
                if (resultValida.payload.length > 0) {
                    let sql = `DELETE FROM ${tabla} as inv WHERE "inv"."${campos}" = '${codXProducto}'`        
                    const query_0 = knex.raw(sql)
                    console.log("borrar delete Query ---------------------------------- "/*, query_0.toString()*/);
                    // if (transaccion)
                    query_0.transacting(transaccion);
                    let resultado = await this.Global.rawSelectResponse(query_0, true, transaccion)
                    if (resultado.error) {
                        return {error: true}
                    }else{
                        this.result =  resultado
                    }  
                }else{
                    this.result = {error: false, payload: {rowCount: 1}}
                }
            }

            if(count == lengthDatos){
                return this.result
            }
        }
    }


    async actulizaEstadoProducto(obj:any, transaccion:any = null){
        let sql = `UPDATE inventarios_productos SET estado = '${obj.estado}' WHERE codigo_producto = '${obj.codProducto}'`

        const query_0 = knex.raw(sql)
        console.log("actulizaEstadoProducto Query ---------------------------------- "/*, query_0.toString()*/);
        if (transaccion)
        query_0.transacting(transaccion);
        return await this.Global.rawSelectResponse(query_0, true, transaccion);
    }

    async validaClaseSub(obj:any){
        let sql = `select * from inventarios_productos ip 
                where grupo_id = '${obj.grupoId}' 
                    and clase_id = '${obj.claseId}' 
                    and subclase_id = '${obj.subclaseId}' 
                    and producto_id = '${obj.consecutivo}'`

        let query = knex.raw(sql)
        console.log("validaClaseSub Query ---------------------------------- ", query.toString());
        let result = await this.Global.builderSelectResponse(query);
        return this.Global.checkQueryAll(result);
    }
}

export default Query;
