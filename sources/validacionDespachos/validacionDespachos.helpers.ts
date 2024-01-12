import ValidacionDespachosQuery from './validacionDespachos.query';
import CiudadesController from './../ciudades/ciudades.controller';
import PlanillasDespachoController from './../planillasDespacho/planillasDespacho.controller';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';

class RotulosHelper {
    vdQry: ValidacionDespachosQuery;
    Err: Error;
    Glb: Global;

    constructor() {
        this.vdQry = new ValidacionDespachosQuery()
        this.Err = new Error()
        this.Glb = new Global()
    }


    cdsCtl(): CiudadesController { return new CiudadesController(); }
    vdsCtl(): PlanillasDespachoController { return new PlanillasDespachoController(); }


    async registroSalidaBodega(args:any){
        // let trx = await this.vdQry.knex.transaction()
        var obj = {
            prefijo: args.prefijo,
            numero: args.numero,
            numeroGuia: args.numeroGuia,
            cantidadCaja: args.tipoEmpaque.cantidadCaja,
            cantidadNevera: args.tipoEmpaque.cantidadNevera,
            cantidadBolsa: args.tipoEmpaque.cantidadBolsa,
            tipoIdtercero: args.tipoIdtercero,
            terceroId: args.terceroId,
            conductor: args.conductor,
            ayudante: args.ayudante,
            placa: args.placa,
            fechaEnvio: args.fechaEnvio,
            tipoPaisId: args.ciudad.pais_id,
            tipoDptoid: args.ciudad.departamento_id,
            tipoMpioId: args.ciudad.id,
            usuarioId: args.usuario_id,
            observacion: args.observacion,
            operarioId: args.operarioId,
            listaAgrupados: args.documentos
        }

        let resultado = await this.vdQry.listarOneSalidaDetalle(obj)

        if (resultado.length === 0 || obj.numeroGuia.trim() === "") {
            console.log("Entrando al modal de registroSalida ..... ");
            // return G.Q.ninvoke(that.m_ValidacionDespachos, 'registroSalida', obj);
        } else {
            throw {msg: 'La Guia ya se encuentra registrada'};
        }

        
        console.log("registroSalidaBodega helper ---------------------------- ", obj);

        

        // trx.commit()
        
    }

}

export default RotulosHelper;
