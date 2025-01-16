import Global from '../../global_helpers/global.helpers';
import Soap from '../../global_helpers/soap.helpers';
import query from './trazabilidadPendientes.query';
import PedidosClienteQuery from '../pedidosCliente/pedidosCliente.query';
import UrlsExternas from '../../lib/UrlsExternas';
import facturacionProveedoresQuery from '../facturacionProveedores/facturacionProveedores.query';
import { retry } from 'rxjs';
import { format } from 'date-fns';


class TrazabilidadPendientesHelper {

    Glb: Global;
    soap: Soap;
    query: query;

    constructor() {
        this.Glb = new Global();
        this.soap = new Soap();
        this.query = new query();
    }

    async listarPendientes(obj: any) {
        console.log(obj)
        const result = await this.query.listarPendientes(obj);
        if (result.error) throw { error: true, msg: 'Error al consultar pendientes' };
        return result;
    }

    async contarPendientes(obj: any) {
        console.log(obj)
        const result = await this.query.contarPendientes(obj);
        if (result.error) throw { error: true, msg: 'Error al contar pendientes' };
        return result;
    }

    async obtenerTopMedicamentos(obj: any) {
        console.log(obj)
        const result = await this.query.obtenerTopMedicamentos(obj);
        if (result.error) throw { error: true, msg: 'Error al obtener top medicamentos' };
        return result;
    }

    async obtenerTopBarriosDomicilio(obj: any) {
        console.log(obj)
        const result = await this.query.obtenerTopBarriosDomicilio(obj);
        if (result.error) throw { error: true, msg: 'Error al obtener top barrios' };
        return result;
    }

    async obtenerTopFarmaciasDomicilio(obj: any) {
        console.log(obj)
        const result = await this.query.obtenerTopFarmaciasDomicilio(obj);
        if (result.error) throw { error: true, msg: 'Error al obtener top farmacias' };
        return result;
    }

    async obtenerNovedadesEntrega(obj: any) {
        console.log(obj)
        const result = await this.query.obtenerNovedadesEntrega(obj);
        if (result.error) throw { error: true, msg: 'Error al obtener top medicamentos' };
        return result;
    }

    async listarTrasladosId() {
        const result = await this.query.listarTrasladosId();
        if (result.error) throw { error: true, msg: 'Error al consultar traslados' };
        return result;
    }

    async listarPedidosDuana() {
        const result = await this.query.listarPedidosDuana();
        if (result.error) throw { error: true, msg: 'Error al consultar listarPedidosDuana' };
        return result;
    }

    async listarPedidosFarmacia() {
        const result = await this.query.listarPedidosFarmacia();
        if (result.error) throw { error: true, msg: 'Error al consultar listarPedidosFarmacia' };
        return result;
    }

    async listarOrdenes() {
        const result = await this.query.listarOrdenes();
        if (result.error) throw { error: true, msg: 'Error al consultar listarOrdenes' };
        return result;
    }

    async guardarTramitePendiente(obj: any) {
        const result = await this.query.guardarTramitePendiente(obj);
        if (result.error) throw { error: true, msg: 'Error al consultar listarOrdenes' };
        return result;
    }

    async actualizarTramitePendiente(obj: any) {
        const result = await this.query.actualizarTramitePendiente(obj);
        if (result.error) throw { error: true, msg: 'Error al actualizar tramite' };
        return result;
    }

    async cargarArchivoAgotado(obj: any) {
        const result = await this.query.cargarArchivoAgotado(obj);
        if (result.error) throw { error: true, msg: 'Error al actualizar tramite' };
        return result;
    }

    async cambiarEstadoPendiente(obj: any) {

        const result = await this.query.cambiarEstadoPendiente(obj);
        if (result.error) throw { error: true, msg: 'Error al cambiarEstadoPendiente' };
        return result;
    }

    async generarPDfUltimaEntrega(obj: any) {

        var dataPDF: any = {};
        var date = new Date();
        dataPDF.fecha_impresion = date.getFullYear() + '-' + ("0" + (date.getMonth() + 1)).slice(-2) + '-' + ("0" + date.getDate()).slice(-2) + '  (' + ("0" + date.getHours()).slice(-2) + ':' + ("0" + date.getMinutes()).slice(-2) + ':' + ("0" + date.getSeconds()).slice(-2) + ')';
        dataPDF.tieneMedicamentosDispensados = false;
        dataPDF.dispensados = [];
        dataPDF.firma = {
            documentoFirmado: false,
            dataurl: null
        }

        //Obtener cabecera formula

        let cabecera = await this.query.obtenerCabeceraFormula(obj.formula_id)
        dataPDF.formula = {...cabecera[0], direccion: obj.direccion_domicilio? obj.direccion_domicilio : obj.direccion_farmacia + " Farmacia"};

        //Obtener ultimos pendientesç

        let ultimosPendEntregados = await this.query.obtenerDespachoMedicamentosPendientes(obj.formula_id, false)

        dataPDF.tieneMedicamentosPendientesDispensados = ultimosPendEntregados.length > 0 ? true : false;
        dataPDF.pendientesDispensados = ultimosPendEntregados;

        if (dataPDF.tieneMedicamentosPendientesDispensados) {
            dataPDF.fecha = true;
            dataPDF.fecha_disp = ultimosPendEntregados[0].fecha_registro;
        }

        //Obtener diagnosticos de formulas, revisar por qué no lo usa
        //Obtener la firma del paciente
        if (dataPDF.tieneMedicamentosPendientesDispensados) {
            let objFirmaPaciente = {
                formula_id: obj.formula_id,
                bodegasDocId: dataPDF.pendientesDispensados[0].bodegas_doc_id,
                numeracion: dataPDF.pendientesDispensados[0].numeracion
            }

            let firmaPaciente = await this.query.obtenerFirmaPaciente(objFirmaPaciente)


            if (firmaPaciente.length > 0) {
                dataPDF.firma.documentoFirmado = true;
                dataPDF.firma.dataurl = firmaPaciente[0].dataurl;
            }

        }

        //Crear obj para usar la función global de generar PDF

        var datos = {
            serverUrl: obj.serverUrl,
            formula: dataPDF.formula,
            tieneMedicamentosDispensados: dataPDF.tieneMedicamentosDispensados,
            tieneMedicamentosPendientesDispensados: dataPDF.tieneMedicamentosPendientesDispensados,
            dispensados: dataPDF.dispensados,
            pendientesDispensados: dataPDF.pendientesDispensados,
            diagnosticos: dataPDF.diagnosticos,
            firma: dataPDF.firma,
            fecha: dataPDF.fecha,
            fecha_disp: dataPDF.fecha_disp,
            fecha_impresion: dataPDF.fecha_impresion,
            archivoHtml: 'medicamentosDispensadosTodo.html',
            reporte: "Medicamentos_dispensados_todo_"
        };

        console.log(datos)

        var pdf = await this.__generarPdf(datos);
        return pdf.payload;

    }

    async __generarPdf(datos) {

        let info = {
            name: this.Glb.ramdom(10) + "_" + this.Glb.dateFrmt1(new Date()),
            // htmlUrl: './sources/pedidosFarmacias/reports/pedido.html',
            htmlUrl: './sources/trazabilidadPendientes/reports/' + datos.archivoHtml,
            helpers: { formatMoney: this.Glb.formatMoney },
            fechaActual: this.Glb.dateFrmt2(new Date()),
            makeHtml: true,
            nombreUsuario: datos.usuarioImprime,
            serverUrl: datos.serverUrl,
            margin: "100px",
            footer: {
                contents: {
                    default: `<br><p style='margin: 0 !important; padding: 0 !important; text-align: right !important; font-size: 11px !important;'>PRB</p>`
                }
            },
            format: 'Letter',
            datos: datos
        };

        console.log(datos.formula.formula_papel)

        const obj = {
            name: info.name,
            html: info.htmlUrl,
            data: { info },
            helpers: info.helpers,
            makeHtml: info.makeHtml
        };

        const response = await this.Glb.generatePdf(obj);
        return response;
    }
}


export default TrazabilidadPendientesHelper;
