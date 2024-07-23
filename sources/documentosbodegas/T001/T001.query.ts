
import knex from '../../../config/db_connection';
import Error from '../../../global_helpers/error/error.helpers';
import Global from '../../../global_helpers/global.helpers';

class Query {
    
    Error: Error;
    Glb: Global;
    knex: any = knex;
    
    
    constructor() {
        this.Error = new Error();
        this.Glb = new Global();
    }

    async listarProductos(obj: any){
        const pagina = obj.page || 1 // Puedes ajustar la variable según tu implementación
        const elementosPorPagina = obj.pageSize  // Puedes ajustar la variable según tu implementación
        const offset = (pagina - 1) * elementosPorPagina

        let filtro = ''

        if (obj.valueTipoBusqueda == '1') {
            filtro = `AND b.codigo_producto = '${obj.terminoBusqueda}' `
        }else if (obj.valueTipoBusqueda == '2'){
            filtro = `AND b.descripcion LIKE '%${obj.terminoBusqueda.toUpperCase()}%' `
        }

        let sql = `SELECT  b.codigo_producto,
                b.descripcion,
                b.unidad_id,
                c.descripcion as descripcion_unidad,
                fv.existencia_actual AS existencia,
                d.costo,
                e.concentracion_forma_farmacologica as concentracion,
                fv.lote,
                TO_CHAR(fv.fecha_vencimiento,'DD-MM-YYYY') AS fecha_vencimiento,
                b.tipo_producto_id,
                b.estado
            FROM    existencias_bodegas_lote_fv as fv
            JOIN    existencias_bodegas as ex ON (fv.empresa_id = ex.empresa_id) 
                and (fv.centro_utilidad = ex.centro_utilidad) 
                and (fv.bodega = ex.bodega) 
                and (fv.codigo_producto= ex.codigo_producto)
                and (fv.existencia_actual > 0)
                and (fv.estado = '1')
            JOIN    inventarios as d ON (ex.empresa_id = d.empresa_id)
                and (ex.codigo_producto = d.codigo_producto)
            JOIN    inventarios_productos as b ON (d.codigo_producto = b.codigo_producto)
                and (b.estado = '1')
            LEFT JOIN    medicamentos as e ON (b.codigo_producto = e.codigo_medicamento)
            LEFT JOIN    unidades as c ON (b.unidad_id = c.unidad_id)
            WHERE   
                fv.empresa_id = '${obj.empresaId}'
            AND     fv.centro_utilidad = '${obj.centroUtilidadId}'
            AND     fv.bodega = '${obj.bodegaIdSeleccionada}'
            ${filtro}
            order by b.descripcion ASC
            limit ${elementosPorPagina}
            offset ${offset}`

        const query = knex.raw(sql)
        // console.log("listarProductos Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result);
    }

}
export default Query;