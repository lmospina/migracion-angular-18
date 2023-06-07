import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Settings from '../../lib/Settings';
import Cnts from '../../lib/Constants';

class Query {

    Error: Error;
    Settings: any;
    Cnts: any;
    Glb: any;

    constructor() {
        this.Error = new Error();
        this.Settings = Settings;
        this.Cnts = Cnts;
        this.Glb = new Global();
    }

    async validarUnidadMedidaProducto(codigoProducto: string, cantidad: number){

        let sql = `select case when ( :1 % coalesce(unidad_medida, 1)) = 0 then '1' else '0' end as valido, unidad_medida from
                    inventarios_productos where codigo_producto = :2 `;
        let query = knex.raw(sql, {1 : cantidad, 2 : codigoProducto});

        return await this.Glb.rawSelectResponse(query);
    }


    async validarProducto(codigoProducto: string,  multiple = false){
        var sql = " select a. *, fc_descripcion_producto(a.codigo_producto) as descripcion_producto from inventarios_productos a where a.codigo_producto " + (multiple ? `in (${codigoProducto})` : `= '${codigoProducto}'`);
        let query = knex.raw(sql);
        return await this.Glb.builderSelectResponse(query);
    }

    async consultarPrecioReguladoProducto(empresaId: string, codigoProducto: string, contratoId: number | string, consolidado = false, terminoBusqueda = ''){

        let sql = `SELECT c.contrato_cliente_id,
                            a.codigo_producto,
                            a.precio_regulado,
                            b.sw_regulado,
                            c.empresa_id,
                            COALESCE (d.precio_pactado,0) as precio_pactado,
                            a.costo_ultima_compra,
                            split_part(coalesce(fc_precio_producto_contrato_cliente( :3, a.codigo_producto, ` + (consolidado == true ? `a.empresa_id` : `:1`) + ` ),'0'), '@', 1) as precio_producto,
                            a.empresa_id as empresa
                    FROM inventarios a  INNER JOIN inventarios_productos b
                    ON a.codigo_producto = b.codigo_producto
                    LEFT JOIN vnts_contratos_clientes c
                    ON c.empresa_id = a.empresa_id AND c.contrato_cliente_id = :3
                    LEFT JOIN vnts_contratos_clientes_productos d
                    ON d.contrato_cliente_id = c.contrato_cliente_id AND d.codigo_producto = a.codigo_producto
                    WHERE ` + (consolidado == true ? ` (a.empresa_id, b.codigo_producto) IN ` + terminoBusqueda  : ` a.empresa_id = :1 AND  b.codigo_producto = :2 ` );

        let query = knex.raw(sql, {1: empresaId, 2: codigoProducto, 3: contratoId})
        return await this.Glb.rawSelectResponse(query);
    }

}

export default Query;
