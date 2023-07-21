import {Request, Response, NextFunction} from 'express';
import CPHelpers from './codificacionProductos.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';

export default class CodificacionProductosController {
    CPHelpers: any;
    Error: any;
    Global: any;

    constructor () {
        this.CPHelpers = new CPHelpers();
        this.Error = new Error();
        this.Global = new Global();
    }
    
    ejemplo(req:Request, res:Response){
        res.send({message:"funciona ************"});
    }

    // async listarFacturas(req:Request, res:Response){
    //     const newToken = res.getHeader("newToken");
    //     console.log("listarFacturas  ", req.query);
    //     var data = req.query;
    //     try{
    //         const registroRecepcion = await this.CodificacionProductosHelper.listarFacturas(data);
    //         registroRecepcion.newToken = newToken;
    //         res.send(registroRecepcion);
    //         return true;
    //     }catch(err){
    //         const response = { error: true, payload:err, newToken: newToken};
    //         res.send(response);
    //         return false;
    //     }
    // }

    /**
        * +Descripcion: Lista los productos 
        * @returns {response {error: bool, payload: any[]}}
    */
    async listaProductosCreadosBuscados(req:Request, res:Response){
        let response = await this.CPHelpers.listaProductosCreadosBuscados(req.query);
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista los grupos
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarGrupos(req:Request, res:Response){
        let response = await this.CPHelpers.listarGrupos();        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista las unidades de media
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarUnidadMedida(req:Request, res:Response){
        let response = await this.CPHelpers.listarUnidadMedida();        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista las presentaciones comerciales
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarPresentacionComerc(req:Request, res:Response){
        let response = await this.CPHelpers.listarPresentacionComerc();        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista los clases
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarClases(req:Request, res:Response){
        let response = await this.CPHelpers.listarClases(req.query);        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista los subclases
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarSubClases(req:Request, res:Response){
        let response = await this.CPHelpers.listarSubClases(req.query);        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista el consecutivo del producto
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarConsecutivoProducto(req:Request, res:Response){
        let response = await this.CPHelpers.listarConsecutivoProducto(req.query);        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista las vias de administracion
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarViasAdministracion(req:Request, res:Response){
        let response = await this.CPHelpers.listarViasAdministracion(req.query);        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista los titulares rgistro Invima
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarTitularInvima(req:Request, res:Response){
        let response = await this.CPHelpers.listarTitularInvima(req.query);        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista los tipos de productos
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarTipoProducto(req:Request, res:Response){
        let response = await this.CPHelpers.listarTipoProducto(req.query);        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista los tratamientos especiales
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarTratamientosEspci(req:Request, res:Response){
        let response = await this.CPHelpers.listarTratamientosEspci(req.query);        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista los tratamientos especiales
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarEstadoInvima(req:Request, res:Response){
        let response = await this.CPHelpers.listarEstadoInvima(req.query);        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Valida si el fabricante ya se encuentra creado 
        * @returns {response {error: bool, payload: any[]}}
    */
    async validarFabricante(req:Request, res:Response){
        let response = await this.CPHelpers.validarFabricante(req.query);
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista el id para el nuevo fabricante
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarIdFabricante(req:Request, res:Response){
        let response = await this.CPHelpers.listarIdFabricante(req.query);
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Insertar el fabircante
        * @returns {response {error: bool, payload: any[]}}
    */
    async insertFabricante(req:Request, res:Response){
        let response = await this.CPHelpers.insertFabricante(req.body);
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Insertar el factor conversional x producto
        * @returns {response {error: bool, payload: any[]}}
    */
    async insertFactorConversional(req:Request, res:Response){
        let response = await this.CPHelpers.insertFactorConversional(req.body);
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Eliminar el factor conversional x producto
        * @returns {response {error: bool, payload: any[]}}
    */
    async eliminarFactorCon(req:Request, res:Response){
        let response = await this.CPHelpers.eliminarFactorCon(req.body);
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista los paises
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarPaises(req:Request, res:Response){
        let response = await this.CPHelpers.listarPaises();        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista las unidades de dosificacion
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarUnidadDosificacion(req:Request, res:Response){
        let response = await this.CPHelpers.listarUnidadDosificacion();        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista las unidades de dosificacion
        * @returns {response {error: bool, payload: any[]}}
    */
    async listaTiposRiesgos(req:Request, res:Response){
        let response = await this.CPHelpers.listaTiposRiesgos(req.query);        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista los fabricantes
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarFabricante(req:Request, res:Response){
        let response = await this.CPHelpers.listarFabricante();        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista los perfiles terapeuticos
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarPerfilTerapeutico(req:Request, res:Response){
        let response = await this.CPHelpers.listarPerfilTerapeutico();        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista los bienes y servicios con su codigo
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarCUNSCP(req:Request, res:Response){
        let response = await this.CPHelpers.listarCUNSCP(req.query);        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista los principios activos
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarPrincipiosActivos(req:Request, res:Response){
        let response = await this.CPHelpers.listarPrincipiosActivos();        
        res.send(this.Global.r(response));
    }
    
    /**
        * +Descripcion: Lista los perfiles terapeuticos
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarLogsProductos(req:Request, res:Response){
        let response = await this.CPHelpers.listarLogsProductos(req.query);        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista los grupos clasificacion productos
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarGruposClasificacion(req:Request, res:Response){
        let response = await this.CPHelpers.listarGruposClasificacion(req.query);        
        res.send(this.Global.r(response));
    }
    
    /**
        * +Descripcion: Inserta las subclases moleculas
        * @returns {response {error: bool, payload: any[]}}
    */
    async insertSubclaseMolecula(req:Request, res:Response){
        let response = await this.CPHelpers.insertSubclaseMolecula(req.body);        
        res.send(this.Global.r(response));
    }
    
    /**
        * +Descripcion: Inserta las subclases insumos
        * @returns {response {error: bool, payload: any[]}}
    */
    async insertSubclaseInsumo(req:Request, res:Response){
        let response = await this.CPHelpers.insertSubclaseInsumo(req.body);        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Inserta los grupos
        * @returns {response {error: bool, payload: any[]}}
    */
    async insertGrupo(req:Request, res:Response){
        let response = await this.CPHelpers.insertGrupo(req.body);        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Inserta los grupos
        * @returns {response {error: bool, payload: any[]}}
    */
    async insertLaboratorio(req:Request, res:Response){
        let response = await this.CPHelpers.insertLaboratorio(req.body); 
        res.send(this.Global.r(response));
    }
    
    /**
        * +Descripcion: Lista los laboratorios
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarLaboratoriosClase(req:Request, res:Response){
        let response = await this.CPHelpers.listarLaboratoriosClase(req.query);        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: lista las moleculas subclase
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarMoleculaSubclase(req:Request, res:Response){
        let response = await this.CPHelpers.listarMoleculaSubclase(req.query);        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: lista los insumos subclase
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarInsumosSubclase(req:Request, res:Response){
        let response = await this.CPHelpers.listarInsumosSubclase(req.query);        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Valida si el id del laboratorio ya esta creado
        * @returns {response {error: bool, payload: any[]}}
    */
    async validaGrupo(req:Request, res:Response){
        let response = await this.CPHelpers.validaGrupo(req.query);        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Valida si el id del laboratorio ya esta creado
        * @returns {response {error: bool, payload: any[]}}
    */
    async validaLaboratorio(req:Request, res:Response){
        let response = await this.CPHelpers.validaLaboratorio(req.query);        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Valida si el codigo molecula ya esta creado
        * @returns {response {error: bool, payload: any[]}}
    */
    async validaSubClaseMolecula(req:Request, res:Response){
        let response = await this.CPHelpers.validaSubClaseMolecula(req.query);        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Actualiza las moleculas
        * @returns {response {error: bool, payload: any[]}}
    */
    async actualizaSubcalseMolecula(req:Request, res:Response){
        let response = await this.CPHelpers.actualizaSubcalseMolecula(req.body);        
        res.send(this.Global.r(response));
    }
    
    /**
        * +Descripcion: Actualiza los insumos
        * @returns {response {error: bool, payload: any[]}}
    */
    async actualizaSubcalseInsumos(req:Request, res:Response){
        let response = await this.CPHelpers.actualizaSubcalseInsumos(req.body);        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Actualiza los laboratorios
        * @returns {response {error: bool, payload: any[]}}
    */
    async actualizaClaseLaboratorio(req:Request, res:Response){
        let response = await this.CPHelpers.actualizaClaseLaboratorio(req.body);        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Actualiza el estado de los insumos y las moleculas
        * @returns {response {error: bool, payload: any[]}}
    */
    async actualizaEstadoSubclase(req:Request, res:Response){
        let response = await this.CPHelpers.actualizaEstadoSubclase(req.body);        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Actualiza el estado de los laboratorios
        * @returns {response {error: bool, payload: any[]}}
    */
    async actualizaEstadoLaboratorio(req:Request, res:Response){
        let response = await this.CPHelpers.actualizaEstadoLaboratorio(req.body);        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Actualiza las descripcion del grupo
        * @returns {response {error: bool, payload: any[]}}
    */
    async actualizaGrupo(req:Request, res:Response){
        let response = await this.CPHelpers.actualizaGrupo(req.body);        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Actualiza las descripcion del grupo
        * @returns {response {error: bool, payload: any[]}}
    */
    async actulizaEstadoProducto(req:Request, res:Response){
        let response = await this.CPHelpers.actulizaEstadoProducto(req.body);        
        res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Eliminar grupo seleccionado
        * @returns {response {error: bool, payload: any[]}}
    */
    async eliminarGrupo(req:Request, res:Response){
        let response = await this.CPHelpers.eliminarGrupo(req.body);        
        res.send(this.Global.r(response));
    }
    
    /**
        * +Descripcion: Insertar insumo en tabla inventarios productos
        * @returns {response {error: bool, payload: any[]}}
    */
    async insertInsumo(req:Request, res:Response){
        // let data:any = req.body
        
        // let campos = [
        //     {op: 'grupoId', txt: 'grupo'},
        //     {op: 'claseId', txt: 'clase'},
        //     {op: 'subClaseId', txt: 'subclase'},
        //     {op: 'cantidadBlister', txt: 'cantidad blister'},
        //     {op: 'unidadMedidaId', txt: 'unidad de medida'},
        //     {op: 'cantidadUnidMed', txt: 'cantidad unidad de medida'},
        //     {op: 'presentacionComerId', txt: 'presentacion comercial'},
        //     {op: 'cantidadComerc', txt: 'cantidad presentacion comercial'},
        //     {op: 'codMensaje', txt: 'expediente sanitario'},
        //     {op: 'codMinDefensa', txt: 'codigo min defensa'},
        //     {op: 'iva', txt: 'iva'},
        //     {op: 'tipoProductoId', txt: 'tipo producto'},
        //     {op: 'descripcion', txt: 'descripcion'},
        //     {op: 'descripcionAbrv', txt: 'descripcion obreviada'},
        //     {op: 'dci', txt: 'dci'},
        //     {op: 'fabricanteId', txt: 'fabricante'},
        //     {op: 'paisId', txt: 'pais'},
        // ]

        // let validacion = this.Global.validarCampos(data, campos)
        // console.log("que pasa aqui ---------------- ", validacion);        
        // // if(validacion) return res.send(this.Global.r({error: true, msg: validacion, payload: true}));
        // if(validacion) return res.send({error: true, msg: validacion, payload: validacion});

        let response = await this.CPHelpers.validacionesInsertInsumo(req.body);
        res.send(this.Global.r(response));
    }
    
    /**
        * +Descripcion: Insertar medicamentos
        * @returns {response {error: bool, payload: any[]}}
    */
    async insertMedicamento(req:Request, res:Response){
        let response = await this.CPHelpers.validacionesInsertMedicamento(req.body);
        res.send(this.Global.r(response));
    }
    
    /**
        * +Descripcion: Actualiza el insumo en tabla inventarios prodcutos y guarda en auditoria los cambios 
        * @returns {response {error: bool, payload: any[]}}
    */
    async actualizaInsumo(req:Request, res:Response){
        let response = await this.CPHelpers.actualizaInsumo(req.body);
        res.send(this.Global.r(response));
    }
    
    /**
        * +Descripcion: Actualiza el insumo en tabla inventarios prodcutos y guarda en auditoria los cambios 
        * @returns {response {error: bool, payload: any[]}}
    */
    async actualizaMedicamento(req:Request, res:Response){
        // let data:any = req.body

        // let campos = [
        //     {op: 'grupoId', txt: 'grupo'},
        //     {op: 'claseId', txt: 'clase'},
        //     {op: 'subClaseId', txt: 'subclase'},
        //     {op: 'cantidadBlister', txt: 'cantidad blister'},
        //     {op: 'unidadMedidaId', txt: 'unidad de medida'},
        //     {op: 'cantidadUnidMed', txt: 'cantidad unidad de medida'},
        //     {op: 'presentacionComerId', txt: 'presentacion comercial'},
        //     {op: 'cantidadComerc', txt: 'cantidad presentacion comercial'},
        //     {op: 'codMensaje', txt: 'expediente sanitario'},
        //     {op: 'codMinDefensa', txt: 'codigo min defensa'},
        //     {op: 'tipoProductoId', txt: 'tipo producto'},
        //     {op: 'descripcion', txt: 'descripcion'},
        //     {op: 'descripcionAbrv', txt: 'descripcion obreviada'},
        //     {op: 'dci', txt: 'dci'},
        //     {op: 'fabricanteId', txt: 'fabricante'},
        //     {op: 'paisId', txt: 'pais'},
        //     // 
        //     {op: 'codPrincipioActivo', txt: 'principio activo'},
        //     {op: 'concentracion', txt: 'concentracion'},
        //     {op: 'codConcentracion', txt: 'codigo concentracion'},
        //     {op: 'codCum', txt: 'codigo cum'},
        //     {op: 'perfilTeraId', txt: 'perfil terapeutico'},
        //     {op: 'codRegInvima', txt: 'registro invima'},
        //     {op: 'estadoInvimaId', txt: 'estado invima'},
        //     {op: 'tipoRiesgoId', txt: 'tipo de riesgo'},
        //     {op: 'fechaRegInvima', txt: 'fecha vencimiento r invima'},
        //     {op: 'titularRegInvimaId', txt: 'titular reg invima'},
        //     {op: 'nivelesAtencion', txt: 'niveles de atencion'},
        //     {op: 'nivelesUso', txt: 'niveles de uso'},
        //     {op: 'codFofo', txt: 'codigo fofo'},
        // ]
        // let validacion = this.Global.validarCampos(data, campos)
        // console.log("que pasa aqui ---------------- ", validacion);        
        // // if(validacion) return res.send(this.Global.r({error: true, msg: validacion, payload: true}));
        // if(validacion) return res.send({error: true, msg: validacion, payload: validacion});
       
        // if(validacion) {
        //     console.log("entra en el if ----------------------- ");
            
        //     return res.send(this.Global.r({msg: validacion}))
        // }else{
        // }
        let response = await this.CPHelpers.actualizaMedicamento(req.body);
        res.send(this.Global.r(response));
            
    }
}