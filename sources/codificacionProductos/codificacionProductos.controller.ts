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
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista los grupos
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarGrupos(req:Request, res:Response){
        let response = await this.CPHelpers.listarGrupos();
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista los clases
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarClases(req:Request, res:Response){
        let response = await this.CPHelpers.listarClases(req.query);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista los subclases
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarSubClases(req:Request, res:Response){
        let response = await this.CPHelpers.listarSubClases(req.query);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista el consecutivo del producto
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarConsecutivoProducto(req:Request, res:Response){
        let response = await this.CPHelpers.listarConsecutivoProducto(req.query);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista las vias de administracion
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarViasAdministracion(req:Request, res:Response){
        let response = await this.CPHelpers.listarViasAdministracion(req.query);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista los titulares rgistro Invima
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarTitularInvima(req:Request, res:Response){
        let response = await this.CPHelpers.listarTitularInvima(req.query);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista los paises
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarPaises(req:Request, res:Response){
        let response = await this.CPHelpers.listarPaises();
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista los fabricantes
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarFabricante(req:Request, res:Response){
        let response = await this.CPHelpers.listarFabricante();
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista los perfiles terapeuticos
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarPerfilTerapeutico(req:Request, res:Response){
        let response = await this.CPHelpers.listarPerfilTerapeutico();
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }
    
    /**
        * +Descripcion: Lista los perfiles terapeuticos
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarLogsProductos(req:Request, res:Response){
        let response = await this.CPHelpers.listarLogsProductos(req.query);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Lista los grupos clasificacion productos
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarGruposClasificacion(req:Request, res:Response){
        let response = await this.CPHelpers.listarGruposClasificacion(req.query);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }
    
    /**
        * +Descripcion: Inserta las subclases moleculas
        * @returns {response {error: bool, payload: any[]}}
    */
    async insertSubclaseMolecula(req:Request, res:Response){
        let response = await this.CPHelpers.insertSubclaseMolecula(req.body);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }
    
    /**
        * +Descripcion: Inserta las subclases insumos
        * @returns {response {error: bool, payload: any[]}}
    */
    async insertSubclaseInsumo(req:Request, res:Response){
        let response = await this.CPHelpers.insertSubclaseInsumo(req.body);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Inserta los grupos
        * @returns {response {error: bool, payload: any[]}}
    */
    async insertGrupo(req:Request, res:Response){
        let response = await this.CPHelpers.insertGrupo(req.body);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Inserta los grupos
        * @returns {response {error: bool, payload: any[]}}
    */
    async insertLaboratorio(req:Request, res:Response){
        let response = await this.CPHelpers.insertLaboratorio(req.body);
        // if(response.error) throw response;
        // else 
        res.send(this.Global.r(response));
    }
    
    /**
        * +Descripcion: Lista los laboratorios
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarLaboratoriosClase(req:Request, res:Response){
        let response = await this.CPHelpers.listarLaboratoriosClase(req.query);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: lista las moleculas subclase
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarMoleculaSubclase(req:Request, res:Response){
        let response = await this.CPHelpers.listarMoleculaSubclase(req.query);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: lista los insumos subclase
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarInsumosSubclase(req:Request, res:Response){
        let response = await this.CPHelpers.listarInsumosSubclase(req.query);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Actualiza las moleculas
        * @returns {response {error: bool, payload: any[]}}
    */
    async actualizaSubcalseMolecula(req:Request, res:Response){
        let response = await this.CPHelpers.actualizaSubcalseMolecula(req.body);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }
    /**
        * +Descripcion: Actualiza los insumos
        * @returns {response {error: bool, payload: any[]}}
    */
    async actualizaSubcalseInsumos(req:Request, res:Response){
        let response = await this.CPHelpers.actualizaSubcalseInsumos(req.body);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Actualiza los laboratorios
        * @returns {response {error: bool, payload: any[]}}
    */
    async actualizaClaseLaboratorio(req:Request, res:Response){
        let response = await this.CPHelpers.actualizaClaseLaboratorio(req.body);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Actualiza el estado de los insumos y las moleculas
        * @returns {response {error: bool, payload: any[]}}
    */
    async actualizaEstadoSubclase(req:Request, res:Response){
        let response = await this.CPHelpers.actualizaEstadoSubclase(req.body);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Actualiza el estado de los laboratorios
        * @returns {response {error: bool, payload: any[]}}
    */
    async actualizaEstadoLaboratorio(req:Request, res:Response){
        let response = await this.CPHelpers.actualizaEstadoLaboratorio(req.body);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Actualiza las descripcion del grupo
        * @returns {response {error: bool, payload: any[]}}
    */
    async actualizaGrupo(req:Request, res:Response){
        let response = await this.CPHelpers.actualizaGrupo(req.body);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

    /**
        * +Descripcion: Eliminar grupo seleccionado
        * @returns {response {error: bool, payload: any[]}}
    */
    async eliminarGrupo(req:Request, res:Response){
        let response = await this.CPHelpers.eliminarGrupo(req.body);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

}