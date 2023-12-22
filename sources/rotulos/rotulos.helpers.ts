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

    async generarRotulo(empresaOrigen, empresaId, bodegaId, tipoIdTercero, terceroId, tipoDespacho, docs, inicial, final, embalaje, temperatura, nombreUsuario, observacion, serverUrl){
        let direccion = await this.rsQry.obtenerDireccion(tipoDespacho, empresaId , bodegaId, tipoIdTercero, terceroId);
        console.log('direccion ::::::::::::::::::::', direccion);

        let docus = {};
        let base = docs[0];
        let args:any = {inicial, final, embalaje, temperatura, observacion};
        //tipo despacho = true FARMACIA false CLIENTE
        if(tipoDespacho)
            args.direccion = direccion.nombre + ' ' + (direccion.departamento ? '- ' + direccion.departamento : '') + (direccion.municipio ? ' - ' + direccion.municipio : '') + ' - ' + direccion.direccion + (direccion.telefono ? ' TELEFONO: ' + direccion.telefono : '');
        else{
            args.direccion = base.descripcion + '<b>' + (base.sedeId ? ' SEDE: ' + direccion.nombre : '')+ ' ' + (direccion.departamento ? '- ' + direccion.departamento : '') + (direccion.municipio ? ' - ' + direccion.municipio : '') + ' - ' + direccion.direccion + '</b> TELEFONO: ' + direccion.telefono;
        }

        args.origen = empresaOrigen.empresa_nombre.split(' ')[0] + ' - ' + empresaOrigen.direccion + ' T: ' + empresaOrigen.telefonos;
        console.log('args.origen :::::::::::::::::::::::::::::::', args.origen);
        console.log('args.direccion ------ :::::::::::::::::::::::::::::::', args.direccion);
        docs.forEach(item => {
            docus[item.prefijo] = item.documentos.concat(item.prefijo in docus ? docus[item.prefijo] : []);
        });
        console.log('args.inicial :::::::::::::::::::::::::::::::', inicial);
        console.log('args.final :::::::::::::::::::::::::::::::', final);
        args.cantidad = Array.from(Array(final - (inicial - 1)).keys())
        args.docs = Object.keys(docus).map((key) => {
            return key + ': ' + docus[key].join(',');
        }).join(' - ');

        let info = {
            name: "rotulo_" + this.rsQry.Glb.ramdom(10)+"_"+this.rsQry.Glb.dateFrmt1(new Date()),
            htmlUrl: './sources/rotulos/reports/rotulos.html',
            helpers: {formatMoney: this.rsQry.Glb.formatMoney},
            fechaActual: this.rsQry.Glb.dateFrmt2(new Date()),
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
        const response = await this.rsQry.Glb.generatePdf({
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
