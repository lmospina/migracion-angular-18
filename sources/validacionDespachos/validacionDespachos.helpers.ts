import ValidacionDespachosQuery from './validacionDespachos.query';
import CiudadesController from './../ciudades/ciudades.controller';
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

}

export default RotulosHelper;
