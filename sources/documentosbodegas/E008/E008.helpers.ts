import E008Query from './E008.query';
import documentosBodegasHelper from './../documentosBodegas.helpers';
import Error from '../../../global_helpers/error/error.helpers';
import Global from '../../../global_helpers/global.helpers';


class E008Helper {
  E008Query: E008Query;
  Err: Error;
  Glb: Global;
  docsBodsHelper: documentosBodegasHelper;

    constructor() {
        this.E008Query = new E008Query();
        this.docsBodsHelper = new documentosBodegasHelper();
        this.Err = new Error();
        this.Glb = new Global();
    }

    /**
        * +Descripcion: Obtiene la infotmación necesaria y genera el documento del depacho
        * @param {empresaId} string: empresa id del documento
        * @param {prefijo} string : prefijo del documento
        * @param {numero} string :  numero del documento
        * @param {usuarioId} string : usuario que imprime
        * @param {serverUrl} string : url del server para obtener las imagenes en el PDF
        * @returns {response {error: bool, payload: any[]}}
    */
    async imprimirDocumentoDespacho(empresaId: string, prefijo: string, numero: string|number, usuarioId: string|number, serverUrl: string){
        let cabecera = await this.docsBodsHelper.documentosBodegasQuery.consultarDocumentoDespacho(empresaId, prefijo, numero, usuarioId);
        if(cabecera.direccion_sede) cabecera.direccion = cabecera.direccion_sede;
        let detalle = await this.docsBodsHelper.documentosBodegasQuery.consultarDetalleDocumentoDespacho(empresaId, prefijo, numero);
        let datosAdcicionales = await this.docsBodsHelper.documentosBodegasQuery.consultarDatosAdicionalesDocumento(empresaId, prefijo, numero, cabecera.tipo_doc_bodega_id);
        datosAdcicionales = this.docsBodsHelper.darFormatoTituloAdicionesDocumento(datosAdcicionales);
        let info = {
            name: this.Glb.ramdom(10)+"_"+this.Glb.dateFrmt1(new Date()),
            htmlUrl: './sources/documentosbodegas/E008/reports/despacho.html',
            helpers: {formatMoney: this.Glb.formatMoney},
            fechaActual: this.Glb.dateFrmt2(new Date()),
            makeHtml: true,
            nombreUsuario: cabecera.usuario_imprime,
            serverUrl: serverUrl,
            margin: "10px",
            footer: {
                contents: {
                    default: `<br><p style='margin: 0 !important; padding: 0 !important; text-align: right !important; font-size: 11px !important;'>{{page}}/{{pages}}</p>`
                }
            },
            cabecera: {...cabecera, total: 0, subTotal: 0, totalIva: 0},
            detalle,
            datosAdcicionales
        };
        detalle.forEach(item => {
            info.cabecera.subTotal += item.valor_unitario * item.cantidad;
            info.cabecera.totalIva += (item.iva * item.cantidad);
        })
        info.cabecera.total = (info.cabecera.subTotal + info.cabecera.totalIva).toFixed(2);
        info.cabecera.subTotal = info.cabecera.subTotal.toFixed(2);
        info.cabecera.totalIva = info.cabecera.totalIva.toFixed(2);
        console.log('datosAdcicionales.departamento', datosAdcicionales.departamento);
        info.cabecera.departamentos = datosAdcicionales?.departamento?.valor || info.cabecera.departamento;
        info.detalle.sort(function (a, b) {
            if (a.numero_caja > b.numero_caja)
                return 1;
            if (a.numero_caja < b.numero_caja)
                return -1;
            return 0;
        });
        const obj = {
            name: info.name,
            html: info.htmlUrl,
            data: { info },
            helpers: info.helpers,
            makeHtml: info.makeHtml
        };
        console.log('datosAdcicionales ::::::::::::::::::::::::::::::::::::::::::', info.datosAdcicionales);
        console.log('departamentos ::::::::::::::::::::::::::::::::::::::::::', info.cabecera.departamentos);

        const response = await this.Glb.generatePdf(obj);
        console.log('response ::::::::::::::::::::::::::::::::::::::', response);
        return response.payload;
    }

}

export default E008Helper;
