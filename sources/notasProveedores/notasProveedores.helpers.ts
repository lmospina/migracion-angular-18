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

        let response = await this.nProvQry.temporalEncabezado(obj)

        console.log("crearNotaTemporal temporalEncabezado --------------------------------- ", response);

        data.temporal['encabezado'] = response;
        let response1 = await this.nProvQry.temporalDetalle(obj)

        data.temporal['detalle'] = response;
        data.temporal['detalle'].totalBajaCostoString = number_money(String(data.temporal['detalle'].totalBajaCosto));
        data.temporal['detalle'].totalSubeCostoString = number_money(String(data.temporal['detalle'].totalSubeCosto));

        console.log("response1 ------------------------- ", response1);
        
        // trx.rollback()
        // trx.commit()
    }
}

export default notasProveedoresHelper;