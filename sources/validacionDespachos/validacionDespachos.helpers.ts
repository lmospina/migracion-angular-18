import ValidacionDespachosQuery from './validacionDespachos.query';

class RotulosHelper {
    vdQry: ValidacionDespachosQuery;

    constructor() {
        this.vdQry = new ValidacionDespachosQuery();
    }


}

export default RotulosHelper;
