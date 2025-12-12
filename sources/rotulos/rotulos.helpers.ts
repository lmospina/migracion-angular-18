import RotulosQuery from './rotulos.query';
import TercerosController from '../terceros/terceros.controller';
import DocumentosBodegasController from '../documentosbodegas/documentosbodegas.controller';

class RotulosHelper {
    rsQry: RotulosQuery;

    constructor() {
        this.rsQry = new RotulosQuery();
    }

    dsbsCtl(): DocumentosBodegasController { return new DocumentosBodegasController(); }
    tcrsCtl(): TercerosController { return new TercerosController(); }

    /**
        * Descripcion: Este metodo atiende los rotulos para farmacia y para clientes, por lo tanto cunado se necesita un tipo de rotulo los parametros que se requioeran para el otro tipo se puede enviar en null
        * @param {empresaOrigen} any{} : [ambos] objeto con la información de la empresa se necesitan los campos empresa_nombre, direccion, telefonos
        * @param {farmaciaId} string : [farmacia] id farmacia del desapcho
        * @param {bodegaId} string : [farmacia] id de la bodega del despacho
        * @param {tipoIdTercero} string : [clientes] tipo id tercero
        * @param {terceroId} string : [clientes] id tercera
        * @param {terceroId} string : [clientes] id tercera
        * @param {tipoDespacho} boolean : [ambos] true: farmacia false: cliente
        * @param {inicial} number : [ambos] numero inicial del rotulo por defecto 1
        * @param {final} number : [ambos] numero de rotulos a generar
        * @param {embalaje} string : [ambos] nombre del embalaje apra el rotulo Caja, Nevera, Bolsa, Paquete
        * @param {temperatura} string : [ambos] en caso de que el empaque sea nevera
        * @param {nombreUsuario} string : [ambos] usuario imprime
        * @param {observacion} string : [ambos] observación que saldra en el rotulo
        * @return {response {error: bool, payload: any[]}}
    */
    async generarRotulo(empresaOrigen: any, farmaciaId: string, bodegaId: string, tipoIdTercero: string, terceroId: string, tipoDespacho, docs, inicial, final, embalaje, temperatura, nombreUsuario, observacion, serverUrl){
        let direccion = await this.rsQry.obtenerDireccion(tipoDespacho, farmaciaId , bodegaId, tipoIdTercero, terceroId);
        // console.log('direccion ::::::::::::::::::::', direccion);

        let docus = {};
        let pedidos = {};
        let base = docs[0];
        let args:any = {inicial, final, embalaje, temperatura, observacion};
        //tipo despacho = true FARMACIA false CLIENTE
        if(tipoDespacho)
            args.direccion = direccion.nombre + ' ' + (direccion.departamento ? '- ' + direccion.departamento : '') + (direccion.municipio ? ' - ' + direccion.municipio : '') + ' - ' + direccion.direccion + (direccion.telefono ? ' TELEFONO: ' + direccion.telefono : '');
        else{
            args.direccion = base.descripcion + '<b>' + (base.sedeId ? ' SEDE: ' + direccion.nombre : '')+ ' ' + (direccion.departamento ? '- ' + direccion.departamento : '') + (direccion.municipio ? ' - ' + direccion.municipio : '') + ' - ' + direccion.direccion + '</b> TELEFONO: ' + direccion.telefono;
        }

        args.origen = empresaOrigen.empresa_nombre.split(' ')[0] + ' - ' + empresaOrigen.direccion + ' T: ' + empresaOrigen.telefonos;
        // console.log('args.origen :::::::::::::::::::::::::::::::', args.origen);
        // console.log('args.direccion ------ :::::::::::::::::::::::::::::::', args.direccion);

        console.log("docs --------------------------- ", docs);
        
        docs.forEach(item => {
            docus[item.prefijo] = item.documentos.concat(item.prefijo in docus ? docus[item.prefijo] : []);
        });
        docs.forEach((item) => {
            pedidos[item.pedidoId] = (item.pedidoId in pedidos ? pedidos[item.pedidoId] : []).concat(
              item.documentos
            );
        });
        // console.log('args.inicial :::::::::::::::::::::::::::::::', inicial);
        // console.log('args.final :::::::::::::::::::::::::::::::', final);
        args.cantidad = Array.from(Array(final - (inicial - 1)).keys())
        args.docs = Object.keys(docus).map((key) => {
            return key + ': ' + docus[key].join(',');
        }).join(' - ');

        args.peds = Object.keys(pedidos).map((key) => {
            return pedidos[key].join(',');
        }).join(' - ');

        args.peds = Object.keys(pedidos)
        .map((key) => key)
        .join(",");
        console.log("args --------------------------- ", args);

        let info = {
            name: "rotulo_" + this.rsQry.Glb.ramdom(10)+"_"+this.rsQry.Glb.dateFrmt1(new Date()),
            htmlUrl: './sources/rotulos/reports/rotulos.html',
            helpers: {formatMoney: this.rsQry.Glb.formatMoney},
            fechaActual: this.rsQry.Glb.dateFrmt3(new Date()),
            makeHtml: true,
            nombreUsuario: nombreUsuario,
            serverUrl: serverUrl,
            margin: "10px",
            footer: {
                contents: {
                    default: `<br><p style='margin: 0 !important; padding: 0 !important; text-align: right !important; font-size: 11px !important;'>{{page}}/{{pages}}</p>`
                }
            },
            ...args
        };
        const response = await this.rsQry.Glb.generatePdf_old({
            name: info.name,
            orientation: 'landscape',
            html: info.htmlUrl,
            data: { info },
            helpers: info.helpers,
            makeHtml: info.makeHtml
        }, {orientation: 'landscape'});
        return response;



    }

}

export default RotulosHelper;
