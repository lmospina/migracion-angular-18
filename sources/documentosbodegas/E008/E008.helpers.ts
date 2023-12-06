import E008Query from './E008.query';
import documentosBodegasHelper from './../documentosBodegas.helpers';
import Error from '../../../global_helpers/error/error.helpers';
import Global from '../../../global_helpers/global.helpers';
import PedidosClienteHelper from './../../pedidosCliente/pedidosCliente.helpers';
// import PedidosFarmaciasController from './../../pedidosFarmacias/pedidosFarmacias.controller';


class E008Helper {
    e008Query: E008Query;
    Err: Error;
    Glb: Global;
    docsBodsHelper: documentosBodegasHelper;
    pcHelper: PedidosClienteHelper;
    // pfController: PedidosFarmaciasController;

    constructor() {
        this.e008Query = new E008Query();
        this.docsBodsHelper = new documentosBodegasHelper();
        this.pcHelper = new PedidosClienteHelper();
        // this.pfController = new PedidosFarmaciasController();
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

    async consultarDocumentoTemporalClientes(numeroPedido, usuarioId = null, eliminarItemTablet = null){
        let documentoTemporal = await this.e008Query.consultarDocumentoTemporalClientes(numeroPedido);
        console.log('documentoTemporal :::::::::::::::::::::::::::::::::::', usuarioId , documentoTemporal);
        if(documentoTemporal){
            let detalle = await this.pcHelper.pcQuery.consultarDetallePedido(numeroPedido);
            console.log('detalle :::::::::::::::::::::::::::::::::::::::', detalle);
            if (eliminarItemTablet){
                return this.generarArrayProductos(detalle);
            }
            let detalleTemporal = await this.docsBodsHelper.documentosBodegasQuery.consultarDetalleMovimientoBodegaTemporal(documentoTemporal.documento_temporal_id, usuarioId || documentoTemporal.usuario_id);
            console.log('detalle :::::::::::::::::::::::::::::::::::::::', detalleTemporal);
        } else
            return null;
    }

    generarArrayProductos(data){
        let itemsRecorridos = [];
        let arrayProductos = [];
        data.forEach(_item => {
            if(!(itemsRecorridos.includes(_item.codigo_producto))){
                itemsRecorridos.push(_item.codigo_producto);
            }
        })

        itemsRecorridos.forEach(item=>{
            let arrayMismoProducto = data.filter(_item => { return _item.codigo_producto == item });
            if(arrayMismoProducto.length > 0){
                let productoUnificado = this.retornarCantidadUnificarProducto(arrayMismoProducto);
                arrayProductos.push(productoUnificado);
            }
        })

        return arrayProductos;
    }

    retornarCantidadUnificarProducto(arrayProducto){
        let producto = JSON.parse(JSON.stringify(arrayProducto[0]));
        let cantidad = 0;

        console.log("arrayProducto ====== ", JSON.stringify(arrayProducto));
        arrayProducto.map(item => {
          cantidad += Number(item.cantidad_ingresada)
        } );

        producto.cantidad_ingresada = cantidad;
        producto.cantidad_temporalmente_separada = cantidad;
        producto.cantidad_pendiente = producto.cantidad_solicitada - cantidad;
        return producto
      }

}

export default E008Helper;
