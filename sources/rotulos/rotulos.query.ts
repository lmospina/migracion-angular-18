import knex from '../../config/db_connection';
import Global from '../../global_helpers/global.helpers';
import Sttgs from '../../lib/Settings';
import Cnts from '../../lib/Constants';

class RotulosQuery {

    Glb: Global;
    knex: any = knex;

    constructor() {
        this.Glb = new Global();
    }


    async verificarDocumentos(empresaActual, empresaId, centroUtilidadId, bodegaId, tipoIdTercero, terceroId, tipoDespacho, prefijo, documentos){
        let sq, tb, whe = "";
        sq = `SELECT a.empresa_id, a.prefijo, a.numero, e.razon_social as nombre, tp.pais, td.departamento, municipio, e.telefonos as telefono , e.direccion`;
        if(tipoDespacho){
            tb = `  ,a.solicitud_prod_a_bod_ppal_id as pedido_id FROM inv_bodegas_movimiento_despachos_farmacias a
                    INNER JOIN solicitud_productos_a_bodega_principal sp ON sp.solicitud_prod_a_bod_ppal_id = a.solicitud_prod_a_bod_ppal_id`;
            whe = ` WHERE sp.farmacia_id = '${empresaId}' and sp.centro_utilidad = '${centroUtilidadId}' and sp.bodega = '${bodegaId}'`;
        } else {
            tb = ` ,vop.sede_id, vop.tipo_id_sede, a.pedido_cliente_id as pedido_id FROM inv_bodegas_movimiento_despachos_clientes a  INNER JOIN ventas_ordenes_pedidos vop ON vop.pedido_cliente_id = a.pedido_cliente_id AND   a.tipo_id_tercero = '${tipoIdTercero}' and a.tercero_id = '${terceroId}' and a.empresa_id = vop.empresa_id`;
            whe =  `WHERE a.tipo_id_tercero = '${tipoIdTercero}' and a.tercero_id = '${terceroId}' and a.empresa_id = '${empresaId}'`;
        }
        sq +=   tb + `
                LEFT JOIN  empresas e ON e.empresa_id = a.empresa_id
                LEFT JOIN tipo_mpios tm ON e.tipo_dpto_id = tm.tipo_dpto_id AND e.tipo_pais_id = tm.tipo_pais_id AND e.tipo_mpio_id = tm.tipo_mpio_id
                LEFT JOIN tipo_dptos td ON e.tipo_dpto_id = td.tipo_dpto_id AND e.tipo_pais_id = td.tipo_pais_id
                LEFT JOIN tipo_pais tp ON e.tipo_pais_id = tp.tipo_pais_id ${whe} `;

        sq += ` and a.empresa_id = '${empresaActual}' and a.prefijo = '${prefijo}' and a.numero IN (${documentos.join(',')})`;

        var query = knex.raw(sq);
        console.log('sq ::::::::::::::::::.', sq);
        let result = await this.Glb.builderSelectResponse(query , true);
        return this.Glb.checkQueryAll(result);
    }

    async obtenerDireccion(tipoDespacho, farmacia, bodega, tipoIdTercero, terceroId){
        let sq =  ``;
        if(tipoDespacho){
            sq = ` SELECT  e.descripcion as nombre, null as pais, zb.descripcion as departamento, null as municipio,null as telefono , e.ubicacion as direccion
                    FROM bodegas e
                    LEFT JOIN zonas_bodegas zb ON e.zona_id = zb.id
                    WHERE e.empresa_id = '${farmacia}' and e.bodega = '${bodega}'`;
        } else {
            sq = ` SELECT e.nombre_tercero as nombre, tp.pais, td.departamento, municipio, e.telefono, e.direccion
                    FROM terceros e
                    LEFT JOIN tipo_mpios tm ON e.tipo_dpto_id = tm.tipo_dpto_id AND e.tipo_pais_id = tm.tipo_pais_id AND e.tipo_mpio_id = tm.tipo_mpio_id
                    LEFT JOIN tipo_dptos td ON e.tipo_dpto_id = td.tipo_dpto_id AND e.tipo_pais_id = td.tipo_pais_id
                    LEFT JOIN tipo_pais tp ON e.tipo_pais_id = tp.tipo_pais_id
                    WHERE e.tercero_id = '${terceroId}' and e.tipo_id_tercero = '${tipoIdTercero}'`;
        }
        let query = knex.raw(sq);
        let result = await this.Glb.builderSelectResponse(query , true);
        return this.Glb.checkQueryAll(result, 'Error al obtener la direccion', true);
    }


}

export default RotulosQuery;
