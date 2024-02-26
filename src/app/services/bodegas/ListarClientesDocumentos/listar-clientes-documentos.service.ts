import { Injectable } from '@angular/core';
import ApiRoutes from 'src/app/lib/API_routes';
import ComunicacionesService from '../../comunicaciones.service';

@Injectable({
  providedIn: 'root'
})
export class ListarClientesDocumentosService {


  emp: any = JSON.parse(localStorage.getItem('data') || '{}');

  constructor(private comunicacionesService: ComunicacionesService) { }


  listaCliente = [];
  listaTiposTerceros = [];
  tiposBusquedaProducto = [
    { value: '0', descripcion: 'descripcion' },
    { value: '1', descripcion: 'Codigo' },
    { value: '2', descripcion: 'Molecula' }
  ];
  // listaProductos = [];
  listaLote = [
    { lote: '853', Fecha_Vencimiento: '31/10/2024', Existencias: '1049', Cantidad: '0', Opcion: 'dft_action' },
    { lote: '6630', Fecha_Vencimiento: '31/12/2024', Existencias: '900', Cantidad: '0', Opcion: 'dft_action' },
    { lote: '6630', Fecha_Vencimiento: '31/12/2024', Existencias: '900', Cantidad: '0', Opcion: 'dft_action' },
    { lote: '6630', Fecha_Vencimiento: '31/12/2024', Existencias: '900', Cantidad: '0', Opcion: 'dft_action' },
    { lote: '6630', Fecha_Vencimiento: '31/12/2024', Existencias: '900', Cantidad: '0', Opcion: 'dft_action' },
    { lote: '6630', Fecha_Vencimiento: '31/12/2024', Existencias: '900', Cantidad: '0', Opcion: 'dft_action' },
    { lote: '6630', Fecha_Vencimiento: '31/12/2024', Existencias: '900', Cantidad: '0', Opcion: 'dft_action' },
    { lote: '6630', Fecha_Vencimiento: '31/12/2024', Existencias: '900', Cantidad: '0', Opcion: 'dft_action' },
    { lote: '6630', Fecha_Vencimiento: '31/12/2024', Existencias: '900', Cantidad: '0', Opcion: 'dft_action' },
    { lote: '6630', Fecha_Vencimiento: '31/12/2024', Existencias: '900', Cantidad: '0', Opcion: 'dft_action' },
    { lote: '6630', Fecha_Vencimiento: '31/12/2024', Existencias: '900', Cantidad: '0', Opcion: 'dft_action' },
    { lote: '6630', Fecha_Vencimiento: '31/12/2024', Existencias: '900', Cantidad: '0', Opcion: 'dft_action' },
    { lote: '6630', Fecha_Vencimiento: '31/12/2024', Existencias: '900', Cantidad: '0', Opcion: 'dft_action' },
    { lote: '6630', Fecha_Vencimiento: '31/12/2024', Existencias: '900', Cantidad: '0', Opcion: 'dft_action' },
    { lote: '6630', Fecha_Vencimiento: '31/12/2024', Existencias: '900', Cantidad: '0', Opcion: 'dft_action' },
    { lote: '6630', Fecha_Vencimiento: '31/12/2024', Existencias: '900', Cantidad: '0', Opcion: 'dft_action' },
    { lote: '6630', Fecha_Vencimiento: '31/12/2024', Existencias: '900', Cantidad: '0', Opcion: 'dft_action' },
    { lote: '6630', Fecha_Vencimiento: '31/12/2024', Existencias: '900', Cantidad: '0', Opcion: 'dft_action' },
    { lote: '6630', Fecha_Vencimiento: '31/12/2024', Existencias: '900', Cantidad: '0', Opcion: 'dft_action' },
    { lote: '6630', Fecha_Vencimiento: '31/12/2024', Existencias: '900', Cantidad: '0', Opcion: 'dft_action' }
  ];


  async buscarCliente(obj) {
    // return this.detalleOrden;

    var url = ApiRoutes.bodegas.listarCleintesBodegas;
    console.log("obj >>>>>>>>>>>>>>>>>>>>>>>  ", obj);

    const lista_Clientes = await this.comunicacionesService.getRequest(url, obj, this.emp);
    try {
      if (!lista_Clientes.error) {

        await this.ordenarListaCliente(lista_Clientes.payload.rows)
        console.log("consulta en listarDetalleOrden XDXDXD>> ", this.listaCliente);

        return this.listaCliente;
      } else {
        throw lista_Clientes.payload;
      }
    } catch (error) {
      return [];
    }
  }

  async listarTiposTerceros() {

    var url = ApiRoutes.bodegas.listarTiposTerceros;

    const lista_TiposTerceros = await this.comunicacionesService.getRequest(url, this.emp);

    try {
      if (!lista_TiposTerceros.error) {

        await this.ordenarlistaTiposTerceros(lista_TiposTerceros.payload.rows)
        console.log("consulta en listarTiposTerceros XDXDXD>> ", this.listaTiposTerceros);
        return this.listaTiposTerceros;

      } else {
        throw lista_TiposTerceros.payload;
      }
    } catch (error) {
      return [];
    }
  }




  async ordenarListaCliente(clientes) {
    this.listaCliente = [];
    console.log("cliente en ordenarListaCliente >>> ", clientes);


    clientes.forEach(cliente => {

      var clnte = {
        tipo_id_tercero: cliente.tipo_id_tercero,
        tercero_id: cliente.tercero_id,
        // identificacion: cliente.tipo_id_tercero + " - " + cliente.tercero_id,
        nombre: cliente.nombre_tercero,
        opcion: "dft_action"
      }
      this.listaCliente.push(clnte);
    });
  }

  async ordenarlistaTiposTerceros(tiposTerceros) {
    this.listaTiposTerceros = [{
      id: "nombre",
      descripcion: "Nombre"
    }];

    tiposTerceros.forEach(tiposT => {
      var tTerceros = {
        id: tiposT.tipo_id_tercero,
        descripcion: tiposT.descripcion
      }
      this.listaTiposTerceros.push(tTerceros);

    });

  }

  //*************************************************************** */

  /**
   * retorna los filtros para bsucar producto
   * @returns 
   */
  async tiposBusquedaProductos() {

    return this.tiposBusquedaProducto;
  }

  /**
   * metodo que busca los productos
   * @param obj array { tipobusquedaProducto, filtroBusqueda }
   * @param tipobusquedaProducto: string - tipo busqueda (nombree - codito, etc)
   * @param filtroBusqueda: string - valor a ser buscado
   * @returns 
   */
  async listarProductos(obj) {

    var url = ApiRoutes.bodegas.listarProductosBodegas;

    const lista_TiposTerceros = await this.comunicacionesService.getRequest(url, obj, this.emp);

    try {
      if (!lista_TiposTerceros.error) {

        console.log("consulta en listarProductos XDXDXD>> ", lista_TiposTerceros);
        return lista_TiposTerceros.payload.rows;

      } else {
        throw lista_TiposTerceros.payload;
      }
    } catch (error) {
      return { error: true, payload: error };
    }
  }

  /**
   *  lista los lotes
   * @param obj array { codigo }
   * @returns 
   */
  async listarLotes(obj) {
    // return this.listaLote;
    var url = ApiRoutes.bodegas.listarLotesDocumentos;

    const lista_lotes = await this.comunicacionesService.getRequest(url, obj, this.emp);

    try {
      if (!lista_lotes.error) {

        console.log("consulta en listarLotes XDXDXD>> ", lista_lotes);
        return lista_lotes.payload.rows;

      } else {
        throw lista_lotes.payload;
      }
    } catch (error) {
      return [];
    }
  }


  /**
   * crea temporal del documento
   * @param obj array { tipo_id_tercero, tercero_id, observacion, concepto_egreso_id, bodegas_doc_id }
   * @returns 
   */
  async newDocTemporal(obj) {
    var url = ApiRoutes.bodegas.newDocTemporal;

    const newDocumetno = await this.comunicacionesService.postRequests(url, obj, this.emp);

    try {
      if (!newDocumetno.error) {

        console.log("consulta en newDocTemporal XDXDXD>> ", newDocumetno);
        return newDocumetno;

      } else {
        throw newDocumetno.payload;
      }
    } catch (error) {
      return [];
    }
  }

  /**
   * agrega el producto al temporal
   * @param obj array { doc_tmp_id, codigo_producto, total_costo, disponible, lote } 
   * @param doc_tmp_id : id del temporal del documento
   * @param codigo_producto : codigo del producto que se va aguardar
   * @param total_costo : valor total 
   * @param disponible : cantidad disponile
   * @param lote: array { tipo_id_tercero, tercero_id, observacion, concepto_egreso_id, bodegas_doc_id } 
   * @returns 
   */
  async agregarItem(obj) {
    var url = ApiRoutes.bodegas.agregarItem;

    const itemGuardado = await this.comunicacionesService.postRequests(url, obj, this.emp);
    console.log("consulta en itemGuardado XDXDXD>> ", itemGuardado);

    try {
      if (!itemGuardado.error) {

        return itemGuardado;

      } else {
        throw itemGuardado;
      }
    } catch (error) {
      return error;
    }
  }



  async get(api, obj: any, modulo: any ='bodegas') {
    var url = ApiRoutes[modulo][api];
    const response = await this.comunicacionesService.getRequest(url, obj, this.emp);    
    return response;
  }
 
  async post(api, obj: any, modulo: any='bodegas') {    
    var url = ApiRoutes[modulo][api];
    const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp);
    return listaProductos;
  }
  
  async put(api, obj: any, id) {
    var url = ApiRoutes.bodegas[api];
    const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp, id);
    return listaProductos;
  }

}
