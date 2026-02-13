import { Request, Response, NextFunction } from 'express';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import FeHelper from './formulacionExterna.helpers';


export default class formulacionExternaController {

    Error: any;
    Glb: Global;
    FeHelper: FeHelper

    constructor() {
        this.Error = new Error();
        this.Glb = new Global();
        this.FeHelper = new FeHelper();
    }

    async esUsuarioFarmaciaApoyo(req: Request, res: Response) {
        let data: any = req.query;
        let campos = [
            { op: 'usuarioId', txt: 'usuario' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.esUsuarioFarmaciaApoyo(data);

        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async esFormulaFarmaciaApoyo(req: Request, res: Response) {
        let data: any = req.query;
        let campos = [
            { op: 'usuarioId', txt: 'usuario' },
            { op: 'numero_formula', txt: 'numero formula' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.esFormulaFarmaciaApoyo(data);

        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async buscarFormulas(req: Request, res: Response) {

        let data: any = req.query;
        let campos = [
            { op: 'usuarioId', txt: 'usuario' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.buscarFormulas(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async listarFarmaciasApoyo(req: Request, res: Response) {

        let data: any = req.query;

        let response = await this.FeHelper.FeQuery.listarFarmaciasApoyo(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async obtenerRangos(req: Request, res: Response) {

        let response = await this.FeHelper.FeQuery.obtenerRangos();
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async listarTiposPlanes(req: Request, res: Response) {

        let response = await this.FeHelper.FeQuery.listarTiposPlanes();
        res.send(this.Glb.r({ error: false, payload: response }));
    }


    async listarMedicamentosPendientesPorDispensar(req: Request, res: Response) {
        console.log("\n\n\n -->> req.query <<--  \n\n\n ");

        let data: any = req.query;
        let campos = [
            { op: 'numero_formula', txt: 'numero formula' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };

        let response = await this.FeHelper.FeQuery.listarMedicamentosPendientesPorDispensar(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async obtenerDispensacionMedicamentosTmp(req: Request, res: Response) {

        let data: any = req.query;
        let response = await this.FeHelper.FeQuery.obtenerDispensacionMedicamentosTmp(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async eliminarDispensacionMedicamentoTmp(req: Request, res: Response) {

        let data: any = req.body;
        let campos = [
            { op: 'esm_dispen_tmp_id', txt: 'id del temporal de dispensacion' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.FeQuery.eliminarDispensacionMedicamentoTmp(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async eliminarDispensacionMedicamentoTmpPorFormula(req: Request, res: Response) {

        let data: any = req.body;
        let campos = [
            { op: 'formula_id', txt: 'id de la formula' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.FeQuery.eliminarDispensacionMedicamentoTmpPorFormula(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async eliminarMedicamentoTmp(req: Request, res: Response) {

        let data: any = req.body;
        let campos = [
            { op: 'fe_medicamento_id', txt: 'id del temporal de dispensacion' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.eliminarMedicamentoTmp(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async obtenerLotesDeProducto(req: Request, res: Response) {

        let data: any = req.query;

        console.log("data de obtenerLotesDeProducto >>> ", data);

        // let campos = [
        //     {op: 'esm_dispen_tmp_id', txt: 'id del temporal de dispensacion'},
        // ];

        // let validacion = this.Glb.validarCampos(data, campos);
        // if(validacion) throw {msg: validacion};
        let response = await this.FeHelper.obtenerLotesDeProducto(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async insertarDispensacionMedicamentoTmp(req: Request, res: Response) {
        let data: any = req.body;

        let campos = [
            { op: 'usuarioId', txt: 'usuario' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.insertarDispensacionMedicamentoTmp(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async verificarLoteEstaInsertado(req: Request, res: Response) {
        let data: any = req.query;

        let campos = [
            { op: 'numero_formula', txt: 'numero de formula' },
            { op: 'codigo_producto', txt: 'codigo de producto' },
            { op: 'fecha_vencimiento', txt: 'fecha de vencimiento' },
            { op: 'lote', txt: 'lote' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.FeQuery.verificarLoteEstaInsertado(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async updateAutorizacionPorMedicamento(req: Request, res: Response) {
        let data: any = req.body;

        let campos = [
            { op: 'fe_medicamento_id', txt: 'id del medicamento' },
            { op: 'observacion_autorizacion', txt: 'observacion de autorizacion' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.FeQuery.updateAutorizacionPorMedicamento(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async inactivarPendiente(req: Request, res: Response) {
        let data: any = req.body;

        let campos = [
            { op: 'esm_pendiente_dispensacion_id', txt: 'id del pendiente' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.FeQuery.inactivarPendiente(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async buscarProductosPorPrincipioActivo(req: Request, res: Response) {
        let data: any = req.query;
        let campos = [
            { op: 'principio_activo', txt: 'principio activo' },
            { op: 'pagina', txt: 'pagina' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.FeQuery.buscarProductosPorPrincipioActivo(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async cambiarCodigoPendiente(req: Request, res: Response) {
        let data: any = req.body;
        let campos = [
            { op: 'numero_formula', txt: 'numero formula' },
            { op: 'esm_pendiente_dispensacion_id', txt: 'id del pendiente' },
            { op: 'codigo_cambiar', txt: 'codigo del medicamento anterior' },
            { op: 'codigo_medicamento', txt: 'codigo del medicamento nuevo' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.cambiarCodigoPendiente(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async generarEntrega(req: Request, res: Response) {
        let data: any = req.body;
        // let campos = [
        // ];

        // let validacion = this.Glb.validarCampos(data, campos);
        // if(validacion) throw {msg: validacion};
        let response = await this.FeHelper.generarEntrega(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async generarEntregaPendientes(req: Request, res: Response) {
        let data: any = req.body;
        let campos = [
            { op: 'formula_id', txt: 'id de la formula' },
            { op: 'empresaId', txt: 'empresa' },
            { op: 'bodegaId', txt: 'bodega' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.generarEntregaPendientes(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async guardarNuevaCantidadPendiente(req: Request, res: Response) {
        let data: any = req.body;
        let campos = [
            { op: 'esm_pendiente_dispensacion_id', txt: 'medicamento pendiente' },
            { op: 'cantidad', txt: 'emprecantidadsa' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.FeQuery.guardarNuevaCantidadPendiente(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async insertarLlamadaPacientes(req: Request, res: Response) {
        let data: any = req.body;
        let campos = [
            { op: 'formula_id', txt: 'formula' },
            { op: 'nombre_contacto', txt: 'nombre del contacto' },
            { op: 'telefono_contacto', txt: 'telefono del contacto' },
            { op: 'parentesco', txt: 'parentesco' },
            { op: 'observacion', txt: 'observacion' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.FeQuery.insertarLlamadaPacientes(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async listarLlamadasPacientes(req: Request, res: Response) {
        let data: any = req.query;
        let campos = [
            { op: 'formula_id', txt: 'formula' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.FeQuery.listarLlamadasPacientes(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async asignarPendientesFarmaciaApoyo(req: Request, res: Response) {
        let data: any = req.body;
        let campos = [
            { op: 'formula_id', txt: 'formula' },
            { op: 'farmaciaApoyo', txt: 'farmacia apoyo' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.asignarPendientesFarmaciaApoyo(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async obtenerAfiliado(req: Request, res: Response) {
        let data: any = req.query;
        let campos = [
            { op: 'tipo_busqueda', txt: 'tipo de identificacion' },
            { op: 'identificacion', txt: 'identificacion' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.obtenerAfiliado(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async obtenerProfesionales(req: Request, res: Response) {
        let data: any = req.query;
        let campos = [
            { op: 'termino_busqueda', txt: 'valor a buscar' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.FeQuery.obtenerProfesionales(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }
    async obtenerDiagnosticosFormula(req: Request, res: Response) {
        let data: any = req.query;
        let campos = [
            { op: 'formula_id', txt: 'Formula id' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };

        console.log("DATA--------------------------------------------------", data)
        let response = await this.FeHelper.FeQuery.obtenerDiagnosticosFormula(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async obtenerDiagnosticosFormulaTmp(req: Request, res: Response) {
        let data: any = req.query;
        let campos = [
            { op: 'tmp_formula_id', txt: 'Formula id' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };

        console.log("DATA--------------------------------------------------", data)
        let response = await this.FeHelper.FeQuery.obtenerDiagnosticosFormulaTmp(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async obtenerMunicipios(req: Request, res: Response) {
        let data: any = req.query;
        let campos = [
            { op: 'termino_busqueda', txt: 'valor a buscar' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.FeQuery.obtenerMunicipios(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async consultaExisteFormula(req: Request, res: Response) {
        let data: any = req.query;
        let campos = [
            { op: 'tipo_id_paciente', txt: 'tipo id paciente' },
            { op: 'paciente_id', txt: 'id del paciente' },
            { op: 'formula_papel', txt: 'formula papel' }
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.consultaExisteFormula(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async consultaExisteFormulaTmp(req: Request, res: Response) {
        let data: any = req.query;
        let campos = [
            { op: 'tipo_id_paciente', txt: 'tipo id paciente' },
            { op: 'paciente_id', txt: 'id del paciente' },
            { op: 'formula_papel', txt: 'formula papel' }
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.consultaExisteFormulaTmp(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async obtenerFormulasHc(req: Request, res: Response) {
        let data: any = req.query;
        let campos = [
            { op: 'termino_busqueda', txt: 'valor a buscar' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.FeQuery.obtenerFormulasHc(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async obtenerFormulaExternaTmp(req: Request, res: Response) {
        let data: any = req.query;
        let campos = [
            { op: 'paciente_id', txt: 'Id del paciente' },
            { op: 'tipo_id_paciente', txt: 'Tipo de id' }
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.FeQuery.obtenerFormulaExternaTmp(data.paciente_id, data.tipo_id_paciente, data.fecha_inicial, data.fecha_final);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async insertarFormulaTmp(req: Request, res: Response) {
        let data: any = req.body;
        let campos = [
            { op: 'formula_papel', txt: 'formula' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.insertarFormulaTmp(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async eliminarFormulaExternaTmp(req: Request, res: Response) {
        let data: any = req.body;
        let campos = [
            { op: 'tmp_formula_id', txt: 'formula tmp id' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.eliminarFormulaExternaTmp(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async sincronizarDispensacionAnterior(req: Request, res: Response) {
        let data: any = req.body;

        let response = await this.FeHelper.sincronizarDispensacionAnterior(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async actualizarFormulaTmp(req: Request, res: Response) {
        let data: any = req.body;
        let campos = [
            { op: 'tmp_formula_id', txt: 'formula' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.actualizarFormulaTmp(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async insertarDiagnosticoTmp(req: Request, res: Response) {
        let data: any = req.body;
        let campos = [
            { op: 'tmp_formula_id', txt: 'formula' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.insertarDiagnosticoTmp(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async insertarMedicamentoTmp(req: Request, res: Response) {
        let data: any = req.body;
        let campos = [
            { op: 'tmp_formula_id', txt: 'formula' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.insertarMedicamentoTmp(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async marcarMedicamento(req: Request, res: Response) {
        let data: any = req.body;
        let campos = [
            { op: 'fe_medicamento_id', txt: 'Id medicamento' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.FeQuery.marcarMedicamento(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async consultarMedicamentoFormula(req: Request, res: Response) {
        let data: any = req.query;
        let campos = [
            { op: 'codigo_medicamento', txt: 'Id medicamento' },
            { op: 'numero_formula', txt: 'Id de la Formula' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.FeQuery.consultarMedicamentoFormula(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async eliminarDiagnosticoTmp(req: Request, res: Response) {
        let data: any = req.body;
        let campos = [
            { op: 'tmp_formula_id', txt: 'formula' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.eliminarDiagnosticoTmp(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async buscarProductos(req: Request, res: Response) {
        let data: any = req.query;
        let campos = [
            { op: 'empresa_id', txt: 'Empresa id' },
            { op: 'centro_utilidad', txt: 'Centro Utilidad id' },
            { op: 'bodega_id', txt: 'Bodega id' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.FeQuery.buscarProductos(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async obtenerMedicamentosTmp(req: Request, res: Response) {
        let data: any = req.query;
        let campos = [
            { op: 'tmp_formula_id', txt: 'formula id' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.FeQuery.obtenerMedicamentosTmp(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async consultarBarrios(req: Request, res: Response) {
        let data: any = req.query;
        let campos = [
            { op: 'termino_busqueda', txt: 'valor a buscar' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.FeQuery.consultarBarrios(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async listarMedicamentosBloqueados(req: Request, res: Response) {
        let data: any = req.query;

        let response = await this.FeHelper.FeQuery.listarMedicamentosBloqueados(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async validaTodoPendiente(req: Request, res: Response) {
        let data: any = req.query;
        let campos = [
            { op: 'formula_id', txt: 'Formula id' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.FeQuery.validaTodoPendiente(data.formula_id);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async imprimirMedicamentosDispensados(req: Request, res: Response) {
        let data: any = req.body;
        let campos = [
            { op: 'formula_id', txt: 'Id Formula' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        data.serverUrl = this.Glb.getReqReferer(req);
        let response = await this.FeHelper.imprimirMedicamentosDispensados(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async imprimirTodoDispensado(req: Request, res: Response) {
        let data: any = req.body;
        let campos = [
            { op: 'formula_id', txt: 'Id Formula' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        var serverUrl = this.Glb.getReqReferer(req);
        let response = await this.FeHelper.__imprimirTodoDispensado(data, serverUrl);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async imprimirPendientesDispensados(req: Request, res: Response) {
        let data: any = req.body;
        let campos = [
            { op: 'formula_id', txt: 'Id Formula' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        var serverUrl = this.Glb.getReqReferer(req);
        let response = await this.FeHelper.__imprimirPendientesDispensados(data, serverUrl);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async imprimirMedicamentosPendientesPorDispensar(req: Request, res: Response) {
        let data: any = req.body;
        let campos = [
            { op: 'formula_id', txt: 'Id Formula' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        data.serverUrl = this.Glb.getReqReferer(req);
        let response = await this.FeHelper.imprimirMedicamentosPendientesPorDispensar(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async imprimirMedicamentosPendientesDispensados(req: Request, res: Response) {
        let data: any = req.body;
        let campos = [
            { op: 'formula_id', txt: 'Id Formula' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        data.serverUrl = this.Glb.getReqReferer(req);
        let response = await this.FeHelper.imprimirMedicamentosPendientesDispensados(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async buscarDispensacionesRealizadas(req: Request, res: Response) {
        let data: any = req.query;
        // let campos = [
        //     {op: 'evolucion_id', txt: 'evolucion_id'},
        // ];
        // let validacion = this.Glb.validarCampos(data, campos);
        // if(validacion) throw {msg: validacion};

        data.serverUrl = this.Glb.getReqReferer(req);
        let response = await this.FeHelper.buscarDispensacionesRealizadas(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async obtenerPlanes(req: Request, res: Response) {

        let response = await this.FeHelper.FeQuery.obtenerPlanes();
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async obtenerPaciente(req: Request, res: Response) {
        let data: any = req.query;
        let campos = [
            { op: 'tipo_id_paciente', txt: 'tipo de identificacion' },
            { op: 'documento', txt: 'identificacion' },
            { op: 'tipo_plan', txt: 'tipo plan' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.FeQuery.obtenerPaciente(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async obtenerGeneros(req: Request, res: Response) {
        let response = await this.FeHelper.FeQuery.obtenerGeneros();
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async obtenerEstratos(req: Request, res: Response) {
        let response = await this.FeHelper.FeQuery.obtenerEstratos();
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async obtenerZonasResidencia(req: Request, res: Response) {
        let response = await this.FeHelper.FeQuery.obtenerZonasResidencia();
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async obtenerEstadosCiviles(req: Request, res: Response) {
        let response = await this.FeHelper.FeQuery.obtenerEstadosCiviles();
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async obtenerTiposProfesionales(req: Request, res: Response) {
        let response = await this.FeHelper.FeQuery.obtenerTiposProfesionales();
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async obtenerEspecialidadesProfesional(req: Request, res: Response) {
        let response = await this.FeHelper.FeQuery.obtenerEspecialidadesProfesional();
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async obtenerTiposAfiliado(req: Request, res: Response) {
        let response = await this.FeHelper.FeQuery.obtenerTiposAfiliado();
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async obtenerBodegas(req: Request, res: Response) {
        let data: any = req.query;
        let response = await this.FeHelper.FeQuery.obtenerBodegas(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async obtenerDepartamentos(req: Request, res: Response) {
        let response = await this.FeHelper.FeQuery.obtenerDepartamentos();
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async obtenerSubplanes(req: Request, res: Response) {
        let data: any = req.query;
        let campos = [
            { op: 'tipo_plan', txt: 'tipo plan' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.FeQuery.obtenerSubplanes(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async listarMunicipiosPorDepartamento(req: Request, res: Response) {
        let data: any = req.query;
        let campos = [
            { op: 'departamento', txt: 'departamento' }
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.FeQuery.listarMunicipiosPorDepartamento(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async insertarPaciente(req: Request, res: Response) {
        let data: any = req.body;
        let campos = [
            { op: 'tipoId', txt: 'Tipo de identificación' },
            { op: 'numeroDocumento', txt: 'Número de documento' },
            { op: 'planAtencion', txt: 'Plan de afiliación' },
            { op: 'fechaNacimiento', txt: 'Fecha de nacimiento' },
            { op: 'primerNombre', txt: 'Primer nombre' },
            { op: 'primerApellido', txt: 'Primer apellido' },
            { op: 'sexo', txt: 'Sexo' },
            { op: 'direccionResidencia', txt: 'Dirección de residencia' },
            { op: 'rangoId', txt: 'Rango' },
            { op: 'bodegaId', txt: 'Bodega' },
            { op: 'departamentoId', txt: 'Departamento' },
            { op: 'municipioId', txt: 'Municipio' }
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.insertarPaciente(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async crearProfesional(req: Request, res: Response) {
        let data: any = req.body;
        let campos = [
            { op: 'tipoId', txt: 'Tipo de identificación' },
            { op: 'numeroDocumento', txt: 'Número de documento' },
            { op: 'nombreCompleto', txt: 'Nombre' },
            { op: 'tipoProfesional', txt: 'Tipo profesional' },
            { op: 'sexo', txt: 'Sexo' },
            { op: 'estado', txt: 'Estado' },
        ];


        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.crearProfesional(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async actualizarPaciente(req: Request, res: Response) {
        let data: any = req.body;
        let campos = [
            { op: 'tipoId', txt: 'Tipo de identificación' },
            { op: 'numeroDocumento', txt: 'Número de documento' },
            { op: 'planAtencion', txt: 'Plan de afiliación' },
            { op: 'fechaNacimiento', txt: 'Fecha de nacimiento' },
            { op: 'primerNombre', txt: 'Primer nombre' },
            { op: 'primerApellido', txt: 'Primer apellido' },
            { op: 'sexo', txt: 'Sexo' },
            { op: 'direccionResidencia', txt: 'Dirección de residencia' },
            { op: 'rangoId', txt: 'Rango' },
            { op: 'bodegaId', txt: 'Bodega' },
            { op: 'departamentoId', txt: 'Departamento' },
            { op: 'municipioId', txt: 'Municipio' }
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.actualizarPaciente(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async obtenerPdfAutorizacion(req: Request, res: Response) {
        let data: any = req.query;
        let campos = [
            { op: 'tipo_id_paciente', txt: 'tipo de identificacion' },
            { op: 'paciente_id', txt: 'identificacion' },
            { op: 'formula_id', txt: 'formula id' },
        ];

        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        let response = await this.FeHelper.FeQuery.obtenerPdfAutorizacion(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async uploadFile(req: any, res: any) {
        const data: any = req.body;

        const campos = [
            { op: 'tipoIdPaciente', txt: 'Tipo Id Paciente' },
            { op: 'pacienteId', txt: 'Paciente Id' },
            { op: 'numeroFormula', txt: 'Numero Formula' },
        ];

        const validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        const f = req.files || {};
        console.log(data)
        // valida obligatorios: boucher, derechos, formula
        if (!f.formula?.length) throw { msg: 'Falta archivo FORMULA' };
        if (!f.boucher?.length) throw { msg: 'Falta archivo BOUCHER' };
        if (!f.derechos?.length) throw { msg: 'Falta archivo DERECHOS' };
        data.multiple = true;
        data.items = [];

        data.items.push({ campo: 'formula', file: f.formula[0] });
        data.items.push({ campo: 'boucher', file: f.boucher[0] });
        data.items.push({ campo: 'derechos', file: f.derechos[0] });

        if (f.otro?.length) data.items.push({ campo: 'otro', file: f.otro[0] });

        const response = await this.FeHelper.uploadFile(data);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

}

