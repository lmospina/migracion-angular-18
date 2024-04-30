import notasProveedoresQuery from './notasProveedores.query'
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import { glob } from '../../global_helpers/glob';

const number_money = (price) => {
    let newPrice = new Intl.NumberFormat("de-DE").format(price);
    newPrice = '$' + newPrice
        .replace(/(,)/g, "coma")
        .replace(/(\.)/g, "punto")
        .replace(/(coma)/g, ".")
        .replace(/(punto)/g, ",");
    return newPrice;
};

class notasProveedoresHelper {
    Err: Error;
    Glb: Global;
    nProvQry: notasProveedoresQuery

    constructor() {
        this.nProvQry = new notasProveedoresQuery();
        this.Err = new Error()
        this.Glb = new Global()
    }

    

    async crearNotaTemporal(obj:any){
        // let trx = trxn ? trxn : await this.nProvQry.knex.transaction()
        // glob.trx = trx

        let parametros = obj
        var data = {temporal: {}, factura: {}}
        parametros.empresaId = parametros.empresaId
        parametros.usuarioId = parametros.usuarioId
        parametros.modulo = 'Inv_NotasFacturasProveedor'
        parametros.number_money = number_money
        parametros.conceptoGeneralDefaultCod = '1'
        parametros.conceptoGeneralDefaultNombre = 'Facturacion'
        parametros.conceptoEspecificoDefaultCod = '07'
        parametros.conceptoEspecificoDefaultNombre = 'Medicamentos'
        const concepGenId = parametros.conceptoGeneralDefaultCod

        let response = await this.nProvQry.temporalEncabezado(parametros)
        data.temporal['encabezado'] = response;
        let response1 = await this.nProvQry.temporalDetalle(parametros)

        data.temporal['detalle'] = response1;
        data.temporal['detalle'].totalBajaCostoString = number_money(String(data.temporal['detalle'].totalBajaCosto));
        data.temporal['detalle'].totalSubeCostoString = number_money(String(data.temporal['detalle'].totalSubeCosto));
        
        let response2 = await this.nProvQry.ParametrosNota(parametros)
        data['parametrosNota'] = response2
        
        let response3 = await this.nProvQry.conceptosGenerales()
        data['conceptosGenerales'] = response3
        
        let response4 = await this.nProvQry.conceptosEspecificos({conceptoGeneral: concepGenId})
        data['conceptosEspecificos'] = response4
        
        let response5 = await this.nProvQry.facturaDetalle(parametros, data.temporal['detalle'].all, response4)
        data.factura['detalle'] = response5
        
        let response6 = await this.nProvQry.ParametrosRetencion(parametros, data.temporal)
        data['retencionAnual'] = response6;

        data.temporal['encabezado'].totalConRetenciones =
                (
                    (
                        (
                            (
                                (data.temporal['encabezado'].total) -
                                data['retencionAnual'].retencionFuente) -
                            data['retencionAnual'].retencionIca) -
                        data['retencionAnual'].retencionIva) -
                    data.temporal['encabezado'].valor_descuento);
            data.temporal['encabezado'].totalConRetencionesString = number_money(String(data.temporal['encabezado'].totalConRetenciones));

        return data

        
        // trx.rollback()
        // trx.commit()
    }
}

export default notasProveedoresHelper;