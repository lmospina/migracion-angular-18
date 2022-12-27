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
        this.Global = Global;
    }

    async listarCotizaciones(empresaId: string,bodega: string, fechaInicial:string, fechaFicial:string, terminoBusqueda: string, estadoCotizacion:string, pagina:number){
        console.log('obj =============', empresaId);
        var sql = `
        SELECT fd.prefijo, fd.factura_fiscal, t.nombre_tercero as tercero,fdd.codigo_producto, fc_descripcion_producto(fdd.codigo_producto), fdd.cantidad, fdd.valor_unitario, fdd.cantidad*fdd.valor_unitario as subtotal
        FROM inv_facturas_despacho fd
        INNER JOIN inv_facturas_despacho_d fdd on fd.prefijo = fdd.prefijo and fd.factura_fiscal = fdd.factura_fiscal
        INNER JOIN terceros t on t.tercero_id = fd.tercero_id
        where fd.prefijo = :1 and fd.factura_fiscal = :2
        `;
        var parametros = {
            1: empresaId,
            2: empresaId,
        };
        const query_0 = knex.raw(sql, parametros);
        console.log('epa', query_0.toString());
        return await this.Global.rawSelectResponse(query_0);
    }

}

export default Query;
