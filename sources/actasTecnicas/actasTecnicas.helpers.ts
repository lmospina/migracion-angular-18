import ActasTecnicaQuery from './actasTecnicas.query';
import Error from '../../global_helpers/error/error.helpers';


class ActasTecnicasHelper {
    ActsTsQry: ActasTecnicaQuery;
    Error: Error;

    constructor() {
        this.ActsTsQry = new ActasTecnicaQuery();
        this.Error = new Error();
    }
    
    async obtenerRegistrosRecepcion(fechaInicial: any, fechaFinal: any, filtro: any){
        
        const resultado = await this.ActsTsQry.obtenerRegistrosRecepcion(fechaInicial, fechaFinal, filtro)
        .then(resultado =>{
        if(resultado.rows.length > 0){
            return {error:false, payload:resultado.rows};
        }else{
            throw "Error al obtener los centros de utilidad por empresa";
        }
        })
        .catch(err => {
        return {error:true, payload:err};
        })
        return resultado;
    }

    async guardarActa(obj: any) {
        let trx = await this.ActsTsQry.Glb.crearTrx();
        if(obj.nuevoRegistroSanitario)
            await this.ActsTsQry.actualizarRegistroInvima(obj, trx);
        const id = await this.ActsTsQry.guardarActa(obj, trx);
        let evaluaciones = Object.keys(obj.evaluaciones).map(index => {
            let evaluacion = obj.evaluaciones[index];
            evaluacion.acta_tecnica_id = id;
            evaluacion.observacionEvaluacion = evaluacion.sw_cumple == false ? obj.oservacionVisualOtro  : "";
            return evaluacion;
        });
        await this.ActsTsQry.evalucacionVisual({evaluaciones}, trx);
        await trx.commit();
        return {id};
    }

}

export default ActasTecnicasHelper;