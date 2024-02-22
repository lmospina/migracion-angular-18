import { Injectable } from '@angular/core';
import ApiRoutes from '../../../lib/API_routes';
import ComunicacionesService from '../../comunicaciones.service';
import { global } from '../../../helpers_g/global';


@Injectable({
  providedIn: 'root'
})
export class E007Service {
  
  emp: any = JSON.parse(localStorage.getItem('data') || '{}');
  modulo: any = { ...global.modulo };

  constructor(private comunicacionesService: ComunicacionesService) { }

  listaEgreso = [
    { concepto_egreso_id: "1", descripcion: "ejemplo SALIDAS ASUMIDAS" },
    { concepto_egreso_id: "2", descripcion: "ejemplo MEDIPOL" },
    { concepto_egreso_id: "4", descripcion: "ejemplo MEDCOSMITETIPOL" },

  ]

  /**
   * 
   * @param obj null 
   * @returns 
   */

  async obtenerEgresos(obj: any) {

    var url = ApiRoutes.bodegas.listarEgresos;

    const listaEgresos = await this.comunicacionesService.getRequest(url, obj);
    

    try {
      if (!listaEgresos.error) {
        return listaEgresos.payload.rows;  
      } else {
        throw listaEgresos.payload;
      }

    } catch (error) {
      return { error: true, payload: error };

    }

  }

  async listarEgresos(egresos: any) {

    this.listaEgreso = [];

    egresos.forEach(egreso => {

      var egreso_temporal = {
        concepto_egreso_id: egreso.concepto_egreso_id,
        descripcion: egreso.descripcion
      }

      this.listaEgreso.push(egreso_temporal);
      
    });
    return this.listaEgreso;
   

  }

/**
 * 
 * @param obj filtroBusqueda - nombre o identifiacion del cliente
 * @returns 
 */
  async buscarCliente(obj) {

    var url = ApiRoutes.bodegas.listarCleintesBodegas;
    console.log("obj >>>>>>>>>>>>>>>>>>>>>>>  ", obj);

    const lista_Clientes = await this.comunicacionesService.getRequest(url, obj, this.emp);
    try {
      if (!lista_Clientes.error) {

        // console.log("consulta en buscarCliente XDXDXD>> ", lista_Clientes);

        return lista_Clientes.payload.rows;
      } else {
        throw lista_Clientes.payload;
      }
    } catch (error) {
      return [];
    }

  }
  /**
   * Metodo que busca los productos añadidos al documento
   * @param obj array: {doc_tmp_id }
   * doc_tmp_id: id del temporal del documento 
   * @returns lista de productos agregados
   */
  async obtenerProductosSeleccioados(obj: any) {
    console.log("vamos en productos seleccionados 2");

    var url = ApiRoutes.bodegas.listarProductosAdd;

    const listarProductosAdd = await this.comunicacionesService.postRequests(url, obj);
    
    console.log("respuesta en listarProductosAdd >>> ", listarProductosAdd);
    

    try {
      if (!listarProductosAdd.error) {
        return listarProductosAdd.payload.rows;  
      } else {
        throw listarProductosAdd.payload;
      }

    } catch (error) {
      return { error: true, payload: error };

    }

  }

  /**
   * 
   * @param obj array {item_id, doc_tmp_id}
   * item_id ide del item a eliminar
   * doc_tmp_id id del temporal a eliminar
   * @returns 
   */
  async eliminarItem (obj)
  {
    var url = ApiRoutes.bodegas.eliminarItem;

    const itemEliminado = await this.comunicacionesService.postRequests(url, obj, this.emp);
    console.log("consulta en itemEliminado XDXDXD>> ", itemEliminado);

    try {
      if (!itemEliminado.error) {

        return itemEliminado;

      } else {
        throw itemEliminado.payload;
      }
    } catch (error) {
      return [];
    }


  }

  /**
   * 
   * @param obj array { doc_tmp_id, concepto_egreso_id, tipo_id_tercero, tercero_id, nombreTercero }
  * doc_tmp_id: id del temporal del documento
  * concepto_egreso_id: id del egreso
  * tipo_id_tercero:  tipo de identificador del tercero
  * tercero_id:  identificacion del tercero
  * nombreTercero: nombre del tercero
   * @returns 
   */
  async crearDocumento (obj)
  {
    var url = ApiRoutes.bodegas.crearDocumento;

    const documentoCreado = await this.comunicacionesService.postRequests(url, obj, this.emp);
    console.log("consulta en documentoCreado XDXDXD>> ", documentoCreado);

    try {
      if (!documentoCreado.error) {

        return documentoCreado;

      } else {
        throw documentoCreado;
      }
    } catch (error) {
      return error;
    }

  }
  async generarPDfDocumentoBodega (obj)
  {
    console.log("obj en generarPDfDocumentoBodega >>>> ", obj);
    var url = ApiRoutes.bodegas.generarPDfDocumentoBodega;

    const doc = await this.comunicacionesService.postRequests(url, obj, this.emp);
    console.log("consulta en generarPDfDocumentoBodega XDXDXD>> ", doc);

    try {
      if (!doc.error) {

        return doc;

      } else {
        throw doc;
      }
    } catch (error) {
      return error;
    }

  }

  async eliminarGetDocTemporal(obj) {

    var url = ApiRoutes.bodegas.eliminarGetDocTemporal;

    const eliminarGetDocTemporal = await this.comunicacionesService.getRequest(url, obj, this.emp);
    console.log("respuesta en eliminarGetDocTemporal >>>> ", eliminarGetDocTemporal);
    
    try {
      if (!eliminarGetDocTemporal.error) {

        return eliminarGetDocTemporal.payload;

      } else {
        throw eliminarGetDocTemporal;
      }
    } catch (error) {
      return error;
    }
  }

  async get(api, obj: any) {
    var url = ApiRoutes.bodegas[api];
    const response = await this.comunicacionesService.getRequest(url, obj, this.emp);    
    return response;
  }

  async post(api, obj: any) {    
    var url = ApiRoutes.bodegas[api];
    const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp);
    return listaProductos;
  }

  async put(api, obj: any, id) {
    var url = ApiRoutes.bodegas[api];
    const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp, id);
    return listaProductos;
  }

}
