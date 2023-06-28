import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Settings from '../../lib/Settings';
import Cnts from '../../lib/Constants';

class Query {
    Error: Error;
    Settings: any;
    Cnts: any;
    Global: Global;

    constructor() {
        this.Error = new Error();
        this.Settings = Settings;
        this.Cnts = Cnts;
        this.Global = new Global();
    }
    async listarContratos(empresaId: string, bodegaId: string, terminoBusqueda: string, tipoBusqueda: string){
        
        let filtroBusqueda = "";
        let parametros = {1: empresaId, 2: bodegaId, 3:terminoBusqueda, 4: tipoBusqueda};
        /*if (terminoBusqueda < '0') {
            console.log("entra si no encuentra busqueda");
            filtroBusqueda = ` AND (c.tercero_id  ${Cnts.db.LIKE} :3) `;
            parametros["3"] = '%' + terminoBusqueda + '%';
        }*/

        if (terminoBusqueda) {
            filtroBusqueda = ` AND (a.nombre_tercero  ${Cnts.db.LIKE} :3 OR c.tercero_id  ${Cnts.db.LIKE} :3)`;
            
            parametros["3"] = '%' + terminoBusqueda + '%';
        }
        
        let sql =`
        SELECT
            a.nombre_tercero,
            a.direccion,
            a.telefono,
            a.email,
            c.contrato_cliente_id as numero_contrato,
            c.empresa_id,
            c.descripcion as descripcion_contrato,
            TO_CHAR(c.fecha_inicio, 'dd-mm-yyyy') AS fecha_inicio,
            TO_CHAR(c.fecha_final, 'dd-mm-yyyy') AS fecha_final,
            c.tipo_id_tercero as tipo_documento,
            c.tercero_id as documento,
            c.codigo_unidad_negocio as unidad_negocio,
            c.contrato_generico,
            c.condiciones_cliente,
            c.observaciones,
            c.estado,
            c.porcentaje_genericos,
            c.porcentaje_marcas,
            c.porcentajes_insumos,
            c.tipo_id_vendedor,
            c.vendedor_id,
            c.valor_contrato,
            c.saldo,
            c.usuario_id,
            TO_CHAR(c.fecha_registro, 'dd-mm-yyyy') AS fecha_registro,
            c.facturar_iva,
            c.sw_sincroniza,
            c.sw_autorizacion,
            c.sw_facturacion_agrupada,
            c.dias_plazo,
            c.cupo_credito,
            e.descripcion as descripcion_unidad,
            d.nombre as nombre_vendedor
        from
            terceros a
            left join terceros_clientes b on a.tipo_id_tercero = b.tipo_id_tercero and a.tercero_id = b.tercero_id
            left join vnts_contratos_clientes c on b.empresa_id = c.empresa_id and b.tipo_id_tercero = c.tipo_id_tercero and b.tercero_id = c.tercero_id
            left join vnts_vendedores d on d.tipo_id_vendedor = c.tipo_id_vendedor and c.vendedor_id = d.vendedor_id
            left join unidades_negocio e on c.codigo_unidad_negocio = e.codigo_unidad_negocio
        where
            a.nombre_tercero  ${Cnts.db.LIKE} :3 OR c.tercero_id  ${Cnts.db.LIKE} :3
        order by
            c.contrato_cliente_id desc
        `
        const query = knex.raw(sql, parametros);
        console.log("Query de listar_contratos*******************************", this.Global.sql(query));

        return await this.Global.rawSelectResponse(query);
    }
}
export default Query;