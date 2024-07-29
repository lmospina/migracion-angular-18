import { Injectable } from '@angular/core';
import ApiRoutes from '../../../lib/API_routes';
import ComunicacionesService from '../../comunicaciones.service';
import { global } from '../../../helpers_g/global';


@Injectable({
  providedIn: 'root'
})
export class E003Service {

  emp: any = JSON.parse(localStorage.getItem('data') || '{}');
  modulo: any = { ...global.modulo };

  constructor(private comunicacionesService: ComunicacionesService) { }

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

//   async verificarAutorizacion(obj) {
//     var url = ApiRoutes.bodegas
//   }

  async get(api, obj: any) {

    console.log(obj)
    var url = ApiRoutes.E003[api];
    const response = await this.comunicacionesService.getRequest(url, obj, this.emp);
    return response;
  }

  async getBodDoc(api, obj: any) {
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
    var url = ApiRoutes.E003[api];
    const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp, id);
    console.log()
    return listaProductos;
  }

}
