import Global from '../../../global_helpers/global.helpers';
import I013Query from './I013.query';
import documentosBodegasHelpers from '../documentosBodegas.helpers';
import GlobalQry from './../../global/global.query';


class I013Helper {

    Glb: Global;
    I013Query: I013Query;
    private _docBsHlp: documentosBodegasHelpers | undefined;
    private _gblQry: GlobalQry | undefined;
    

    constructor() {
        this.Glb = new Global();
        this.I013Query= new I013Query();

    }

    docBsHlp(): documentosBodegasHelpers { if(!this._docBsHlp) {this._docBsHlp = new documentosBodegasHelpers()} return this._docBsHlp; }
    gblQry(): GlobalQry { if(!this._gblQry) {this._gblQry = new GlobalQry()} return this._gblQry; }


    async buscarFormula(obj){
        let [ formula, maxDias ] = await Promise.all([
            this.I013Query.buscarFormula(obj),
            this.gblQry().obtenerVariableSystemTmp({var: 'max_dias_devol_formula'})
        ]);
        // if(formula.estado_fecha =='0')
        //     throw {msg: `La formula ${obj.formulaPapel} no es Del Mes Actual.`}
        if(formula.dias_diferencia > maxDias)
            throw {msg: `La formula ${obj.formulaPapel} tiene mas de ${maxDias} dias.`}
        if(formula.sw_sincronizacion_dispensacion =='1')
            throw {msg: `La formula ${obj.formulaPapel} ya fue sincronizada por lo tanto no puede ser modificada.`}
        console.log('formula ::::::::::::::::::::::::::::', formula);
        formula.detalle = await this.I013Query.productosFormula({...obj, formulaId: formula.formula_id})
        console.log('formula ::::::::::::::::::::::::::::', formula.detalle.filter(item => formula.dias_diferencia_desp > maxDias));
        console.log('formula ::::::::::::::::::::::::::::', formula);
        console.log('maxDias ::::::::::::::::::::::::::::', formula.detalle);
        if(formula.detalle.filter(item => formula.dias_diferencia_desp > maxDias).length)
            throw {msg: `La formula ${obj.formulaPapel} tiene despachos que superan los ${maxDias} dias.`}
        
        return formula;

    }

    async newDocTemp(obj){
        let trx = await this.Glb.crearTrx();

        let [ docTempId, detalle ] = await Promise.all([
            this.docBsHlp().dsbsQry.newDocTemp({...obj, value: 'doc_tmp_id'},trx),
            this.I013Query.productosFormula(obj)
        ]);
        obj.docTempId = docTempId;
        console.log('obj.detalle ::::::::::::::::', detalle);
        let [,] = await Promise.all([
            this.I013Query.registrarTmpDevolucionesFormulaMedica(obj, trx),
            this.docBsHlp().dsbsQry.ingresarBodegaMovimientoTmpProductosAutomatico(detalle.map(item => { return {
                usuario_id: obj.usuarioId,
                doc_tmp_id: obj.docTempId,
                empresa_id: obj.empresaId,
                centro_utilidad: obj.centroUtilidadId,
                bodega: obj.bodegaId,
                codigo_producto: item.codigo_producto,
                cantidad: item.cantidad,
                porcentaje_gravamen: 0,
                total_costo: item.total_costo,
                fecha_vencimiento: item.fecha_vencimiento,
                lote: item.lote,
            }}), trx),
        ]);

        let [ docTmp, detalleTmp ] = await Promise.all([
            this.docBsHlp().dsbsQry.__consultarDocumentoBodegaTemporal(obj, trx),
            this.docBsHlp().dsbsQry.__consultarDetalleMovimientoBodegaTemporal(obj, trx)
        ]);

        console.log('docTmp :::::::::::::::::::::::::::::::', docTmp);
        console.log('detalleTmp :::::::::::::::::::::::::::::::', detalleTmp);
        await trx.commit();
        return {...docTmp, detalle: detalleTmp}
    }


    async deleteDocTemp(obj, trxn = null){
        let trx = await this.Glb.crearTrx(trxn);
        await this.docBsHlp().dsbsQry.eliminarMovimientoBodegaTemporaltblsAdc({...obj, tb: 'I013TMP'}, trx);
        await this.docBsHlp().dsbsQry.eliminarMovimientoBodegaTemporal(obj.docTempId, obj.usuarioId, trx);
        if(!trxn) await trx.commit();
    }

    async getDocTemp(obj){
        let [ docTmp, detalleTmp, formula,
            // docTmpAdc
        ] = await Promise.all([
            this.docBsHlp().dsbsQry.__consultarDocumentoBodegaTemporal({...obj, tb: 'I013TMP'}),
            this.docBsHlp().dsbsQry.__consultarDetalleMovimientoBodegaTemporal(obj),
            this.buscarFormula(obj),
            // this.docBsHlp().dsbsQry.__consultarDocumentoBodegaTemporaltblsAdc({...obj, tb: 'I013TMP'}),
        ]);
        docTmp.detalle = detalleTmp;
        // let formula = await this.buscarFormula({empresaId: obj.empresaId, formulaId: docTmp.formula_id, formulaPapel: docTmp.formula_papel})
        console.log('docTmp :::::::::::::::::::::::::::::::', docTmp);
        console.log('detalleTmp :::::::::::::::::::::::::::::::', detalleTmp);
        console.log('formula :::::::::::::::::::::::::::::::', formula);
        return {formula, docTmp};
        
    }


    async createDoc(obj){
        // let promesas = [];
        // let cont = 0;
        // let trx = await this.Glb.crearTrx();
        // let [ infoDoc, formula] = await Promise.all([
        //     this.docBsHlp()._crearDocumento({...obj, tb: 'I013TMP'}, trx),
        //     this.buscarFormula(obj),
        // ]);
        // if(obj.formulaId != infoDoc.docTmp.formula_id) throw {msg: 'Se ha presentado un error al identificar la formula'}
        // if(formula.detalle.length != infoDoc.detalledocTmp.length) throw {msg: 'Los productos de la formula y del termporal no coinciden'}
        // console.log('infoDoc ::::::::::::::::::::', infoDoc);
        // await Promise.all([
        //     this.I013Query.anularFormulaExterna({
        //         formulaId: formula.formula_id,
        //         tipoIdPaciente: formula.tipo_id_paciente,
        //         pacienteId: formula.paciente_id,
        //     },trx),
        //     this.docBsHlp().dsbsQry.insertarMovimientoBodegaTemporaltblsAdc({data:{
        //         empresa_id: obj.empresaId,
        //         prefijo: infoDoc.prefijoDocumento,
        //         numero: infoDoc.numeracionDocumento,
        //         formula_id: infoDoc.docTmp.formula_id,
        //         formula_papel: infoDoc.docTmp.formula_papel
        //     }, tb: 'I013'}, trx),
        //     this.deleteDocTemp(obj, trx),
        // ]);
        
        // formula.detalle.forEach(item => promesas.push(this.I013Query.actualizarCantDevueltaDespFormulaMedica(item, trx)));
        // let resultados = await Promise.allSettled(promesas);
        // console.log("\n--- Resultados ---");
        // resultados.forEach((res, index) => {
        //     if (res.status === 'fulfilled')
        //         cont++;
        //     else 
        //         throw res.reason;
        // });
        // if(cont != (formula.detalle.length)) throw {msg: 'Error al atualizar las cantidades devueltas.'}
        // await trx.rollback();

        // var objDoc = {
        //     empresaId: infoDoc.empresaId,
        //     prefijo: infoDoc.prefijoDocumento,
        //     numero: infoDoc.numeracionDocumento,
        //     tipo_doc_bodega_id: 'I013',
        //     nombreUsuario: infoDoc.nombreUsuario
        // }

        var objDoc = {
            empresaId: 'FC',
            prefijo: 'IDP',
            numero: '1102',
            tipo_doc_bodega_id: 'I013',
            nombreUsuario: 'Sistemas Duanaa'
        }
        let pdf = await this.docBsHlp().generarPDfDocumentoBodega(objDoc)
        return pdf.payload;
        return {pdf};
        
    }

    

    
}

export default I013Helper;
