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
        }else{
            let params =  response.payload
            let lengthDatos = params.length
            let count = 0
            let item:any
    
            while (count < lengthDatos) {
                let llave = Object.keys(params)[count]
                item = params[llave]
                count++
    
                const result = await this.listaFactorConversion(item.codigo_producto)
    
                item.conversion = result.payload
                
                if (count == lengthDatos) {
                    return {error: false, payload: params} 
                } 
            }
        }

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
            prod.descripcion || ' ' || prod.contenido_unidad_venta || ' ' || uni.descripcion || ' ' || pc.descripcion || ' X ' || prod.cantidad as descripcion_full,
            prod.porc_iva as iva,
            prod.estado,
            grp.sw_medicamento,
            pc.descripcion || ' X ' || prod.cantidad as presentacion_comercial,
            case
                when prod.sw_regulado = '1' then 'SI'
                else 'NO'
            end as producto_regulado,
            '' as modificar,
            '' as conversion,
            '' as estadoInactivar
        from
            inv_grupos_inventarios grp,
            inv_clases_inventarios cla,
            inv_subclases_inventarios sub,
            inventarios_productos prod,
            unidades uni,
            inv_presentacioncomercial as pc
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
            ${filtro}
            ORDER BY grp.Grupo_Id, prod.estado DESC,prod.descripcion ASC
            limit 50`

        let parametros = {1: obj.empresaId, 2: "%"+obj.filtroBusqueda+"%"}

        const query_0 = knex.raw(sql)
        console.log("listaProductosCreadosBuscados Query ---------------------------------- "/*, query_0.toString()*/);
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
        console.log("listarGrupos Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }

    async listarPerfilTerapeutico(){
        let sql = `select
                    cod_anatomofarmacologico,
                    descripcion,
                    "Sistema_organico",
                    codificacion_dian
                from
                    inv_med_cod_anatofarmacologico`
        
        const query_0 = knex.raw(sql)
        console.log("listarPerfilTerapeutico Query ---------------------------------- "/*, query_0.toString()*/);
        return await this.Global.rawSelectResponse(query_0);
    }
}

export default Query;
