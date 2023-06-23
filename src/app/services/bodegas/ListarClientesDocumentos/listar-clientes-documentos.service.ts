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
  listaProductos = [];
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

  async tiposBusquedaProductos() {

    return this.tiposBusquedaProducto;
  }


  async listarProductos(obj) {

    var url = ApiRoutes.bodegas.listarProductosBodegas;

    const lista_TiposTerceros = await this.comunicacionesService.getRequest(url, obj, this.emp);

    try {
      if (!lista_TiposTerceros.error) {

        await this.ordenarListaProductos(lista_TiposTerceros.payload.rows)
        console.log("consulta en listarProductos XDXDXD>> ", this.listaProductos);
        return this.listaProductos;

      } else {
        throw lista_TiposTerceros.payload;
      }
    } catch (error) {
      return [];
    }
  }


  async ordenarListaProductos(productos) {
    this.listaProductos = [];

    productos.forEach(producto => {
      var prod = {
        codigo: producto.codigo_producto,
        descripcion: producto.descripcion,
        existencia: producto.existencia,
        disponibilidad: producto.cantidad_disponible,
        costo: producto.costo,
        opcion: 'dft_action'
      }
      this.listaProductos.push(prod);

    });

  }

  async listarLotes(obj) {
    // return this.listaLote;
    var url = ApiRoutes.bodegas.listarLotesDocumentos;

    const lista_lotes = await this.comunicacionesService.getRequest(url, obj, this.emp);

    try {
      if (!lista_lotes.error) {

        await this.ordenarListaLotes(lista_lotes.payload.rows)
        console.log("consulta en listarLotes XDXDXD>> ", this.listaLote);
        return this.listaLote;

      } else {
        throw lista_lotes.payload;
      }
    } catch (error) {
      return [];
    }
  }


  async ordenarListaLotes(lotes) {
    this.listaLote = [];
    console.log("lotes >>>>> ", lotes);
    

    lotes.forEach(lote => {      
      var lt = {
        lote: lote.lote,
        Fecha_Vencimiento: lote.fecha_v,
        Existencias: lote.existencia_actual,
        Cantidad: null,
        Opcion: 'dft_action'
      }
      this.listaLote.push(lt);

    });

  }

  async newDocTemporal(obj) {
    var url = ApiRoutes.bodegas.newDocTemporal;

    const newDocumetno = await this.comunicacionesService.getRequest(url, obj, this.emp);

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

  async agregarItem(obj) {
    var url = ApiRoutes.bodegas.agregarItem;

    const itemGuardado = await this.comunicacionesService.getRequest(url, obj, this.emp);

    try {
      if (!itemGuardado.error) {

        console.log("consulta en itemGuardado XDXDXD>> ", itemGuardado);
        return itemGuardado;

      } else {
        throw itemGuardado.payload;
      }
    } catch (error) {
      return [];
    }
  }

}
