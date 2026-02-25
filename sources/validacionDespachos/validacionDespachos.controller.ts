import {Request, Response} from 'express';
import validacionDespachosHelper from './validacionDespachos.helpers';
import validacionDespachosQuery from './validacionDespachos.query';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import { copyFileToAnotherLocation } from '../../lib/OperacionArchivos';
import cnst from '../../lib/Constants'
import path from 'path';

export default class validacionDespachosController {
    vdHlp: validacionDespachosHelper;
    vdQry: validacionDespachosQuery;
    Error: Error;
    Global: Global;

    constructor () {
        this.Error = new Error();
        this.Global = new Global();
        this.vdHlp = new validacionDespachosHelper();
        this.vdQry = new validacionDespachosQuery();
    }

    /**
        * +Descripcion: Lista los productos para modulo de auditoria x descripcion, molecula o codigo
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarTransportadoras(req:Request, res:Response){
        let response = await this.vdQry.listarTransportadoras(req.query);
        res.send(this.Global.r({ error: false, payload: response }));
    }

    /**
        * +Descripcion: Lista las entradas x descripcion, molecula o codigo
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarRegistroEntrada(req:Request, res:Response){
        let response = await this.vdQry.listarRegistroEntrada(req.query);
        res.send(this.Global.r({ error: false, payload: response }));
    }

    /**
        * +Descripcion: Lista los terceros x descripcion o terceroId y empresa
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarTerceros(req:Request, res:Response){
        let data:any = req.query;
        let payload = await this.vdQry.listarTerceros(data);
        res.send(this.Global.r({error:false, payload}));
    }

    /**
        * +Descripcion: Lista los prefijos x empresa
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarPrefijosEspecialEmpresa(req:Request, res:Response){
        let data:any = req.query;
        let payload = await this.vdQry.listarPrefijosEspecialEmpresa(data);
        res.send(this.Global.r({error:false, payload}));
    }

    /**
        * +Descripcion: Crear un registro de entrada
        * @returns {response {error: bool, payload: any[]}}
    */
    async registroEntrada(req:Request, res:Response){
        let trx = await this.Global.crearTrx();
        let data: any = req.body
        if(!Object.values(data?.tipoEmpaque || {}).some(
            valor => typeof valor === 'number' && !isNaN(valor) && valor > 0
        )) throw {msg: 'Debe tener al menos un tipo empaque'}
        this.Global.validacionCampos(data, [
            {op: 'transportadoraId', txt: 'transportadora'},
            {op: 'numero', txt: 'numero'},
            {op: 'terceroId', txt: 'cliente'},
            {op: 'operario_id', txt: 'operario'},
            {op: 'prefijo', txt: 'prefijo'},
            {op: 'transportadoraId', txt: 'transportadora'},
            {op: 'tipoEmpaque', txt: 'Tipo de empaque'},
            {op: 'numeroGuia', txt: 'Numero Guia'},
        ])
        let payload = await this.vdQry.registroEntrada(data)
        trx.commit()
        res.send(this.Global.r({error:false, payload}))
    }

    /**
        * +Descripcion: Actualiza los registros de entrada
        * @returns {response {error: bool, payload: any[]}}
    */
    async modificarRegistroEntradaBodega(req:Request, res:Response){
        let trx = await this.Global.crearTrx();
        let data: any = req.body
        let campos = [
            {op: 'registro_entrada_bodega_id', txt: 'Id registro entrada'},
            {op: 'tipoEmpaque', txt: 'Tipo de empaque'},
            {op: 'numeroGuia', txt: 'Numero Guia'},
        ]
        let validacion = this.Global.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let payload = await this.vdQry.modificarRegistroEntradaBodega(data)
        trx.commit()
        res.send(this.Global.r({error:false, payload}))
    }

    /**
        * +Descripcion: lista las ciudades x pais CO
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarCiudadesPais(req:Request, res:Response){
       await this.vdHlp.cdsCtl().listarCiudadesPais(req, res)
    }

    /**
        * +Descripcion: Consulta el detalle de las plantillas
        * @returns {response {error: bool, payload: any[]}}
    */
    async consultarDocumentosPlanillaDespachoDetalle(req:Request, res:Response){
       await this.vdHlp.vdsCtl().consultarDocumentosPlanillaDespachoDetalle(req, res)
    }

    /**
        * +Descripcion: Lista las salidas x descripcion, molecula o codigo
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarRegistroSalida(req:Request, res:Response){
        let response = await this.vdQry.listarRegistroSalida(req.query);
        res.send(this.Global.r({ error: false, payload: response }));
    }

    /**
        * +Descripcion: Lista las salidas x descripcion, molecula o codigo
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarImagenes(req:Request, res:Response){
        let response = await this.vdHlp.listarImagenes(req.query);
        res.send(this.Global.r({ error: false, payload: response }));
    }

    /**
        * +Descripcion: Crear registro de salida
        * @returns {response {error: bool, payload: any[]}}
    */
    async registroSalidaBodega(req:Request, res:Response){
        let data: any = req.body
        let campos = [
            {op: 'operarioId', txt: 'Despachador'},
            {op: 'conductor', txt: 'Conductor'},
            {op: 'ayudante', txt: 'Ayudante'},
            {op: 'placa', txt: 'Placa'},
            {op: 'ciudad', txt: 'Ciudad'},
            {op: 'fechaEnvio', txt: 'Fecha y hora'},
            {op: 'terceroId', txt: 'Cliente'},
            {op: 'tipoEmpaque', txt: 'Tipo de empaque'},
            {op: 'numeroGuia', txt: 'Numero Guia'},
        ]
        let validacion = this.Global.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.vdHlp.registroSalidaBodega(data);
        res.send(this.Global.r({ error: false, payload: response }));
    }

    /**
        * +Descripcion: Lista las empresas x razon social
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarEmpresas(req:Request, res:Response){
        let data: any = req.query
        let response = await this.vdQry.listarEmpresas(data.empresaNombre);
        res.send(this.Global.r({ error: false, payload: response }));
    }

    /**
        * +Descripcion: Lista los despachos aprobados
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarDespachosAprobados(req:Request, res:Response){
        let data: any = req.body
        // let campos = [
        //     // {op: 'idPlantilla', txt: 'Id plantilla'},
        //     {op: 'fechaInicial', txt: 'Fecha Inicial'},
        //     {op: 'fechaFinal', txt: 'Fecha Final'},
        // ]
        // let validacion = this.Global.validarCampos(data, campos)
        // if(validacion) throw {msg: validacion}
        let response = await this.vdQry.listarDespachosAprobados(data);
        res.send(this.Global.r({ error: false, payload: response }));
    }

    /**
        * +Descripcion: Consulta documentos x usuario
        * @returns {response {error: bool, payload: any[]}}
    */
    async consultarDocumentosUsuario(req:Request, res:Response){
        await this.vdHlp.bdcCtl()._consultarDocumentosUsuario(req, res)
    }

    /**
        * +Descripcion: Validar la existencia de documento
        * @returns {response {error: bool, payload: any[]}}
    */
    async validarExistenciaDocumento(req:Request, res:Response){
        let data: any = req.body
        let campos = [
            // {op: 'idPlantilla', txt: 'Id plantilla'},
            {op: 'prefijo', txt: 'Prefijo'},
            {op: 'numero', txt: 'Datos documento'},
        ]
        let validacion = this.Global.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        data.prefijo = data.prefijo.toUpperCase()
        let response = await this.vdHlp.validarExistenciaDocumento(data);
        res.send(this.Global.r({ error: false, payload: response }));
    }

    /**
        * +Descripcion: Validar la existencia de documento
        * @returns {response {error: bool, payload: any[]}}
    */
    async registrarAprobacion(req:Request, res:Response){
        let data: any = req.body
        let campos = [
            {op: 'empresaId', txt: 'Empresa Id'},
            {op: 'usuarioId', txt: 'Usuario Id'},
            // {op: 'prefijo', txt: 'prefijo'},
        ]
        let validacion = this.Global.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.vdHlp.registrarAprobacion(data);
        res.send(this.Global.r({ error: false, payload: response }));
    }

    /**
        * +Descripcion: Cargar Archivo
        * @returns {response {error: bool, payload: any[]}}
    */
    async uploadFile(req:any, res:any){
        var data: any = req.body
        let campos = [
            {op: 'idPlantilla', txt: 'Plantilla Id'},
            {op: 'prefijo', txt: 'Prefijo'},
            {op: 'numero', txt: 'numero'},
            {op: 'files', txt: 'Archivo(s)'},
        ]
        let validacion = this.Global.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}

        if (req.files.length > 1) {
            data.multiple = true
        }else{
            data.multiple = false
        }

        // if (req.files && Array.isArray(req.files)) {
        //     for (let file of req.files) {
        //         const sourcePath = file.path;
        //         const targetPath = path.join(cnst.rutaCopiaArchivos, file.originalname);
        //         const success = await copyFileToAnotherLocation(sourcePath, targetPath);
        //         console.log("success copia de archivo --------------------- ", success);
        //         if (!success) {
        //             throw {msg: "No se puedo realizar la copia satisfactoriamente"}
        //         }
        //     }
        // }

        let response = await this.vdHlp.uploadFile(data);
        res.send(this.Global.r({ error: false, payload: response }));
    }

    /**
        * +Descripcion: Lista las farmacias
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarCentrosUtilidadbodega(req:any, res:any){
        // let gblQry:GlobalQry = this.gblQry();
        var data: any = req.query
        let campos = [
            {op: 'terminoBusqueda', txt: 'Filtro de busqueda'},
        ]
        let validacion = this.Global.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.vdHlp.listarCentrosUtilidadbodega(data);
        res.send(this.Global.r({ error: false, payload: response }));
    }

    /**
        * +Descripcion: Lista las farmacias
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarClientesCiudad(req:any, res:any){
        var data: any = req.query
        let campos = [
            {op: 'terminoBusqueda', txt: 'Filtro de busqueda'},
        ]
        let validacion = this.Global.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.vdHlp.listarClientesCiudad(data);
        res.send(this.Global.r({ error: false, payload: response }));
    }

    /**
        * +Descripcion: Lista las farmacias
        * @returns {response {error: bool, payload: any[]}}
    */
    async documentosDespachosPorCliente(req:any, res:any){
        var data: any = req.query
        let campos = [
            {op: 'tipo_id', txt: 'Tipo Id'},
            {op: 'tercero_id', txt: 'Tercero Id'},
        ]
        let validacion = this.Global.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.vdHlp.documentosDespachosPorCliente(data);
        res.send(this.Global.r({ error: false, payload: response }));
    }

    /**
        * +Descripcion: Lista las farmacias
        * @returns {response {error: bool, payload: any[]}}
    */
    async documentosDespachosPorFarmacia(req:any, res:any){
        var data: any = req.query
        let campos = [
            {op: 'farmacia_id', txt: 'Farmacia Id'},
            {op: 'centro_utilidad_id', txt: 'Centro de Utilidad Id'},
        ]
        let validacion = this.Global.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.vdHlp.documentosDespachosPorFarmacia(data);
        res.send(this.Global.r({ error: false, payload: response }));
    }

    /**
        * +Descripcion: Eliminar imagenes
        * @returns {response {error: bool, payload: any[]}}
    */
    async eliminarImagen(req:any, res:any){
        var data: any = req.body
        let campos = [
            {op: 'id', txt: 'Id imagen'},
        ]
        let validacion = this.Global.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        data.serverUrl = this.Global.getReqReferer(req)
        let response = await this.vdHlp.eliminarImagen(data);
        res.send(this.Global.r({ error: false, payload: response }));
    }
}
