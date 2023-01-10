import { Injectable } from '@angular/core';
import ApiRoutes from '../../lib/API_routes';
import { ComunicacionesService } from '../comunicaciones.service';
import {
  HttpClient,
  HttpEvent,
  HttpParams,
  HttpResponse,
} from '@angular/common/http';
// import { User, UserInfo } from './user';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OrdenesCompraService {

  constructor(private http: HttpClient) { }

  /******
  obtenerRecepciones: obtiene todas las recepciones
  Variables:
    listRecepcion: contiene todos los datos de una recepcion
  ******/
  async obtenerRecepciones(obj: any){
    var url = ApiRoutes.ordenesCompra.listarRecepciones;
    const listRecepcion = await new ComunicacionesService().getRequest(url, obj);
      try{;
        if(!listRecepcion.error){
          return listRecepcion;
        }else{
          throw listRecepcion.payload;
        }
      }catch(error){
        return { error: true, payload: error };
      }
  }

  /******
  listarProductosRecepciones: obtiene todos los productos de una recepcion
  Variables:
    listProductsRecepcion: contiene todos los productos de una recepcion
  ******/
  async obtenerProductosRecepciones(obj: any){
    var url = ApiRoutes.ordenesCompra.listarProductosRecepciones;
    const listProductsRecepcion = await new ComunicacionesService().getRequest(url, obj);
      try{;
        if(!listProductsRecepcion.error){
          return listProductsRecepcion;
        }else{
          throw listProductsRecepcion.payload;
        }
      }catch(error){
        return { error: true, payload:error };
      }
  }

  /******
  obtenerAllProductsOrdenes: obtiene todos los productos para una orden
  Variables:
    listAllProductsOrdenes: contiene todos los productos para una orden
  ******/
  async obtenerAllProductsOrdenes(obj: any){
    var url = ApiRoutes.ordenesCompra.listarAllProductsOrdenes;
    const listAllProductsOrdenes = await new ComunicacionesService().getRequest(url, obj);
      try{;
        if(!listAllProductsOrdenes.error){
          return listAllProductsOrdenes;
        }else{
          throw listAllProductsOrdenes.payload;
        }
      }catch(error){
        return { error: true, payload:error };
      }
  }

  /******
  registrarRecepcionMercancia: registra una nueva recepcion
  Variables:
    listProductsRecepcion: contiene la respuesta del registro de la recepcion
  ******/
  async registrarRecepcionMercancia(obj: any){
    var url = ApiRoutes.ordenesCompra.registrarRecepcionMercancia;
    const listProductsRecepcion = await new ComunicacionesService().getRequest(url, obj);
    try{;
      if(!listProductsRecepcion.error){
        return listProductsRecepcion;
      }else{
        throw listProductsRecepcion.payload;
      }
    }catch(error){
      return { error: true, payload: error };
    }
  }

  /******
  modificarProductoRecepcion: Actualiza o modifica datos de un producto
  Variables:
    modifyproductRecepcion: contiene la respuesta de la modificacion del producto
  ******/
  async modificarProductoRecepcion(obj: any){
    var url = ApiRoutes.ordenesCompra.modificarProductoRecepcion;
    const modifyproductRecepcion = await new ComunicacionesService().getRequest(url, obj);
    //console.log("modificar_producto_recepcion", modifyproductRecepcion);
    try{
      if(!modifyproductRecepcion.error){
        return modifyproductRecepcion;
      }else{
        throw modifyproductRecepcion.payload;
      }
    }catch(error){
      return { error: true, payload:error };
    }
  }

  /******
  finalizarVerifyRecepcion: finaliza la verificacion de la recepcion
  Variables:
    finalVerifyRecep: contiene la respuesta de la verificacion de la recepcion
  ******/
  async finalizarVerifyRecepcion(obj: any){
    var url = ApiRoutes.ordenesCompra.finalizarProductoRecepcion;
    const finalVerifyRecep = await new ComunicacionesService().getRequest(url, obj);
    try{
      if(!finalVerifyRecep.error){
        return finalVerifyRecep;
      }else{
        throw finalVerifyRecep.payload;
      }
    }catch(error){
      return { error: true, payload:error };
    }
  }

  async obtenerOrdenes(obj: any){
    var url = ApiRoutes.ordenesCompra.listarOrdenes;
    console.log("obtenerOrdenes service ------------------ ",url);
    
    const listOrdenes = await new ComunicacionesService().getRequest(url, obj);
      try{;
        if(!listOrdenes.error){
          return listOrdenes;
        }else{
          throw listOrdenes.payload;
        }
      }catch(error){
        return { error: true, payload: error };
      }
  }

  /******
  obtenerOrdenesCompras: obtiene las ordenes de compra
  Variables:
    listOrdenesCompras: contiene todas las ordenes de compra
  ******/
  async obtenerOrdenesCompras(filtro: string, codigo_proveedor_id=null){
    console.log("codigo_proveedor_id", codigo_proveedor_id);
    if (codigo_proveedor_id !== null){
      var url = ApiRoutes.ordenesCompra.listarOrdenesCompras;
      var data = {
        bloquearestado: false,
        empresaId: JSON.parse(localStorage.getItem("data")  || '{}').empresa_id,
        centroUtilidad: JSON.parse(localStorage.getItem("data")  || '{}').centro_utilidad_id,
        filtro: filtro,
        codigo_proveedor_id: codigo_proveedor_id
      };
      const listOrdenesCompras = await new ComunicacionesService().getRequest(url, data);
      try{
        if(!listOrdenesCompras.error){
          return listOrdenesCompras;
        }else{
          throw listOrdenesCompras.payload;
        }
      }catch(error){
        return { error: true, payload:error };
      }
    }
    return { error: true, payload:"Error al obtener los productos por recepcion" };
  }

  /******
  obtenerBodegas: obtiene todas las bodegas
  Variables:
    listBodegas: contiene todos las bodegas
  ******/
  async obtenerBodegas(obj: string){
    var url = ApiRoutes.ordenesCompra.listarBodegas;
    var data = {obj: obj};
    const listBodegas = await new ComunicacionesService().getRequest(url, data);
    try{;
      if(!listBodegas.error){
        return listBodegas;
      }else{
        throw listBodegas.payload;
      }
    }catch(error){
      return { error: true, payload: error };
    }
  }

  /******
  obtenerUndNegocios: obtiene todas las unidades de negocio
  Variables:
    listUndNegocios: contiene todos las las unidades de negocios
  ******/
  async obtenerUndNegocios(obj){
    var url = ApiRoutes.ordenesCompra.listarUndNegocios;
    var data = {empresa_id: obj};
    const listUndNegocios = await new ComunicacionesService().getRequest(url, data);
    try{;
      if(!listUndNegocios.error){
        return listUndNegocios;
      }else{
        throw listUndNegocios.payload;
      }
    }catch(error){
      return { error: true, payload: error };
    }
  }

  /******
  obtenerLaboratorios: obtiene todos los laboratorios
  Variables:
    listLaboratorio: contiene todos los laboratorios
  ******/
  async obtenerLaboratorios(obj: string){
    var url = ApiRoutes.ordenesCompra.listarLaboratorios;
    var data = {obj: obj};
    const listLaboratorio = await new ComunicacionesService().getRequest(url, data);
    try{;
      if(!listLaboratorio.error){
        return listLaboratorio;
      }else{
        throw listLaboratorio.payload;
      }
    }catch(error){
      return { error: true, payload: error };
    }
  }

  /******
  obtenerProveedores: obtiene todos los proveedores
  Variables:
    listProveedores: contiene todos los poveedores
  ******/
  async obtenerProveedores(obj: string){
    var url = ApiRoutes.ordenesCompra.listarProveedores;    
    var data = {obj: obj,
                empresaId: JSON.parse(localStorage.getItem("data")  || '{}').empresa_id};
    const listProveedores = await new ComunicacionesService().getRequest(url, data);
    try{;
      if(!listProveedores.error){
        return listProveedores;
      }else{
        throw listProveedores.payload;
      }
    }catch(error){
      return { error: true, payload: error };
    }
  }

  /******
  obtenerTransportadores: obtiene todas las transportadoras
  Variables:
    listTransportadoras: contiene todas las transportadoras
  ******/
  async obtenerTransportadores(obj: string){
    var url = ApiRoutes.ordenesCompra.listarTransportadoras;
    var data = {obj: obj};
    const listTransportadoras = await new ComunicacionesService().getRequest(url, data);
    try{;
      if(!listTransportadoras.error){
        return listTransportadoras;
      }else{
        throw listTransportadoras.payload;
      }
    }catch(error){
      return { error: true, payload: error };
    }
  }

  /******
  obtenerNovedades: obtiene todas las novedades
  Variables:
    listNovedades: contiene todas las novedades
  ******/
  async obtenerNovedades(){
    var url = ApiRoutes.ordenesCompra.listarNovedades;
    var data = {};
    const listNovedades = await new ComunicacionesService().getRequest(url, data);
    try{;
      if(!listNovedades.error){
        return listNovedades;
      }else{
        throw listNovedades.payload;
      }
    }catch(error){
      return { error: true, payload: error };
    }
  }

  /******
  listarUndNegocios: lista los datos de las unidades de negocio que se muestran en pantalla
  Variables:
    listUndNegocio: contiene los datos que se muestran en pantalla de las unidades de negocio
  ******/
  listarUndNegocios(obj: any){
    var listUndNegocio = [];
    if (obj.error)
      return listUndNegocio;
    for(var data of obj.payload.rows){
      listUndNegocio.push({
        name: data.codigo_unidad_negocio+" - "+data.descripcion, 
        id: data.codigo_unidad_negocio
      });
    }
    return listUndNegocio;
  }

  //-----Se modifica 
  /******
  listarBodegas: lista los datos de las bodegas que se muestran en pantalla
  Variables:
    listBodega: contiene los datos que se muestran en pantalla de las bodegas
  ******/
  listarBodegas(obj: any){
    var listBodega = [];
    if (obj.error)      
      return listBodega;
    for(var data of obj.payload.rows){
      listBodega.push({
        name: data.nombre_tercero+" - "+data.direccion,
        id: data.tercero_id,
        tipoIdTercero: data.tipo_id_tercero
      });
    }
    return listBodega;
  }

  /******
  listarproveedores: lista los datos del proveedor que se muestran en pantalla
  Variables:
    listProveedor: contiene los datos que se muestran en pantalla de los proveedores
  ******/
  listarproveedores(obj: any){
    var listProveedor = [];
    if (obj.error)
      return listProveedor;
    for(var data of obj.payload.rows){
      listProveedor.push({
        name: data.nombre_proveedor, 
        id: data.codigo_proveedor_id
      });
    }
    return listProveedor;
  }

  /******
  listarAllProductsOrdenes: lista los datos de los poductos a buscar que se muestran en pantalla
  Variables:
    listAllProductsOrdenes: contiene los datos que se muestran en pantalla de los productos a buscar
  ******/
  listarAllProductsOrdenes(obj: any){
    var listAllProductsOrdenes = [];
    if (obj.error)
      return listAllProductsOrdenes;
    for(var data of obj.payload.rows){
      listAllProductsOrdenes.push({
        codigo_producto: data.codigo_producto, 
        descripcion_producto: data.descripcion_producto,
        ultima_compra: data.costo_ultima_compra,
        cantidad: data.cantidad,        
        opciones: "dft_action",
        sw_regulado: data.sw_regulado,
        tiene_valor_pactado: data.tiene_valor_pactado,
        cantidades: data.cantidades,
        iva: data.iva
      });
    }
    return listAllProductsOrdenes;
  }

  /******
  listarLaboratorios: lista los datos de los laboratorios que se muestran en pantalla
  Variables:
    listLaboratorio: contiene los datos que se muestran en pantalla de los laboratorios
  ******/
  listarLaboratorios(obj: any){
    var listLaboratorio = [];
    if (obj.error)
      return listLaboratorio;
    for(var data of obj.payload.rows){
      listLaboratorio.push({
        name: data.descripcion_laboratorio, 
        id: data.laboratorio_id
      });
    }
    return listLaboratorio;
  }

  /******
  listartransportadoras: lista los datos de la transportadora que se muestran en pantalla
  Variables:
    listTransportadora: contiene los datos que se muestran en pantalla de la transportadora
  ******/
  listartransportadoras(obj: any){
    var listTransportadora = [];
    if (obj.error)
      return listTransportadora;
    for(var data of obj.payload.rows){
      listTransportadora.push({
        name: data.descripcion, 
        id: data.id
      });
    }
    return listTransportadora;
  }

  /******
  listarnovedades: lista los datos de las novedades que se muestran en pantalla
  Variables:
    listNovedad: contiene los datos que se muestran en pantalla de las novedades
  ******/
  listarnovedades(obj: any){
    var listNovedad = [];
    if (obj.error)
      return listNovedad;
    for(var data of obj.payload.rows){
      listNovedad.push({
        name: data.descripcion, 
        id: data.id
      });
    }
    return listNovedad;
  }

  /******
  listarRecepciones: lista los datos de las recepciones que se muestran en pantalla
  Variables:
    listRecepcion: contiene los datos que se muestran en pantalla de las recepciones
  ******/
  listarRecepciones(obj: any){
    var listRecepcion = [];;
    if (obj.error)
      return listRecepcion;
    for(var data of obj.payload){
      listRecepcion.push({
        No_Guia: data.numero_guia, 
        Transportador: data.nombre_transportadora,
        Orden_Compra: data.numero_orden,
        Cajas: data.cantidad_cajas,
        Neveras: data.cantidad_neveras,
        Novedad: data.descripcion_novedad,
        Estado: data.descripcion_estado,
        F_Registro: data.fecha_registro,
        detalle : "dft_action"
      });
    }
    return listRecepcion;
  }

  /******
  listarProuctosRecepcionesData: lista los datos de los productos de recepcion que se muestran en pantalla
  Variables:
    listproductsRecepcion: contiene los datos que se muestran en pantalla de los productos de recepcion
  ******/
  listarProuctosRecepcionesData(obj: any){
    var listproductsRecepcion = [];
    if (obj.error)
      return listproductsRecepcion;
    for(var data of obj.payload.rows){
      listproductsRecepcion.push({ 
        descripcion: data.descripcion_producto,
        cantidad: data.cantidad_solicitada,
        pendiente: data.cantidad_pendiente,
        recibida: data.cantidad_solicitada - data.cantidad_pendiente,
        novedad: data.descripcion_novedad,
        opciones: "dft_action"
      });
    }
    return listproductsRecepcion;
  }

  /******
  listarOrdenesCompras: lista los datos de las ordenes de compra que se muestran en pantalla
  Variables:
    listOrdenCompra: contiene los datos que se muestran en pantalla de las ordenes de compra
  ******/
  listarOrdenesCompras(obj: any){
    var listOrdenCompra = [];
    if (obj.error)
      return listOrdenCompra;
    for(var data of obj.payload.rows){
      listOrdenCompra.push({
        name: data.numero_orden.toString(), 
        id: data.numero_orden
      });
    }
    return listOrdenCompra;
  }

  //--Se le realizo una modificacion para obtener mas informacion
  /******
  listarOrdenes: lista los datos de las ordenes que se muestran en pantalla
  Variables:
    listOrdenCompra: contiene los datos que se muestran en pantalla de las ordenes
  ******/
  listarOrdenes(obj: any){
    var listOrdenes = [];
    if (obj.error)
      return listOrdenes;
    for(var data of obj.payload.rows){
      //novedad = (data.total_novedades !== "0") ? data.total_novedades : "";
      listOrdenes.push({
        nov: data.alerta_ingreso,
        orden: data.numero_orden,
        proveedor: data.nombre_proveedor,
        estado: data.descripcion_estado,
        observacion: data.observacion,
        bodega: data.nombre_bodega,
        digitacion: data.estado_digitacion,
        f_registro: data.fecha_registro,
        f_recibida: data.fecha_recibido,
        f_verificacion: data.fecha_verificado,
        f_ingreso: data.fecha_ingreso,
        opciones: "dft_action",
        codigo_unidad_negocio: data.codigo_unidad_negocio,
        descripcion_unidad_negocio: data.descripcion_unidad_negocio,
        direccion_proveedor: data.direccion_proveedor,
        nit_proveedor: data.nit_proveedor,
        nombre_usuario: data.nombre_usuario,
        telefono_proveedor: data.telefono_proveedor,
        tipo_id_proveedor: data.tipo_id_proveedor,
        direccion_destino: data.direccion_destino,
        nombre_destino: data.nombre_destino,
        unidad_negocio_nit: data.nit_empresa,
        nombre_proveedor: data.nombre_proveedor,
        observacion_Orden: data.observacion_contrato,
        tiene_ingreso_temporal: data.tiene_ingreso_temporal,
        estadoOc: data.estado
      });
    }
    return listOrdenes;
  }

  //-------NUEVOS SERVICIOS

  /******
  obtenerDetalleOrdenCompra: obtiene el detalle de los productos por orden de compra 
  Variables:
    listaDetalleOrdenCompra: contiene el detalle de los productos por orden de compra
  ******/
  async obtenerDetalleOrdenCompra(obj: any){
    var url = ApiRoutes.ordenesCompra.listaDetalleOrdenCompra;
    const listDetalleOrdenCompra = await new ComunicacionesService().getRequest(url, obj);
      try{;
        if(!listDetalleOrdenCompra.error){
          return listDetalleOrdenCompra;
        }else{
          throw listDetalleOrdenCompra.payload;
        }
      }catch(error){
        return { error: true, payload:error };
      }
  }

  /******
  listaDetalleOrdenCompra: lista los datos de los poductos a buscar que se muestran en pantalla
  Variables:
    listaDetalleOrdenCompra: contiene los datos que se muestran en pantalla de los productos a buscar
  ******/
  listaDetalleOrdenCompra(obj: any){
    var listDetalleOrdenCompra = [];
    if (obj.error)
      return listDetalleOrdenCompra;
    for(var data of obj.payload.rows){
      listDetalleOrdenCompra.push({
        codigo_producto: data.codigo_producto,
        descripcion_producto: data.descripcion_producto,
        politicas: "",
        cantidad_solicitada: data.cantidad_solicitada,
        cantidad_pendiente: data.cantidad_pendiente,
        iva: data.porc_iva,
        ultima_compra: data.valor,
        opciones: "dft_action",
        item_id: data.item_id,
        item_id_compras: data.item_id_compras,
        orden: data.numero_orden,
        cantidad_recibida: data.cantidad_recibida,
        subtotal: data.subtotal,
        valor_iva: data.valor_iva,
        total: data.total,
        observacion: data.observacion,
        nombre_tercero: data.nombre_tercero
      });
    }
    return listDetalleOrdenCompra;
  }

  /******
  obteneProductOrdenes: obtiene el detalle de un producto para una orden
  Variables:
    listaProductOrdenes: contiene el detalle de un producto para una orden
  ******/
  async obteneProductOrdenes(obj: any){
    var url = ApiRoutes.ordenesCompra.listaProductOrdenes;
    const listProductOrdenes = await new ComunicacionesService().getRequest(url, obj);
      try{;
        if(!listProductOrdenes.error){
          return listProductOrdenes;
        }else{
          throw listProductOrdenes.payload;
        }
      }catch(error){
        return { error: true, payload:error };
      }
  }

  /******
  listaProductOrdenes: lista los datos de los poductos a buscar que se muestran en pantalla
  Variables:
    listaProductOrdenes: contiene los datos que se muestran en pantalla de los productos a buscar
  ******/
  listaProductOrdenes(obj: any){
    var listProductOrdenes = [];
    if (obj.error)
      return listProductOrdenes;
    for(var data of obj.payload.rows){
      listProductOrdenes.push({
        codigo_producto: data.codigo_producto, 
        descripcion_producto: data.descripcion_producto,
        iva: data.iva,
        ultima_compra: data.costo_ultima_compra,
        cantidad: data.cantidades,
        presentacion: data.presentacion
      });
    }
     return listProductOrdenes;
  }

  /******
  insertarOrdenCompra: Inserta un nuevo codigo de orden de compra
  Variables:
    listInsertOrdenCompra: contiene la respuesta del insert 
  ******/
  async insertarOrdenCompra(obj: any){
    var url = ApiRoutes.ordenesCompra.insertarOrdenCompraDetalle;
    const listInsertOrdenCompra = await new ComunicacionesService().getRequest(url, obj);
    try{;
      if(!listInsertOrdenCompra.error){
        return listInsertOrdenCompra;
      }else{
        throw listInsertOrdenCompra.payload;
      }
    }catch(error){
      return { error: true, payload: error };
    }
  }

  /******
  insertarOrdenCompraDetalle: lista los datos de los productos de recepcion que se muestran en pantalla
  Variables:
    listInsertOrdenCompra: contiene los datos que se muestran en pantalla de los productos de recepcion
  ******/
  insertarOrdenCompraDetalle(obj: any){
    var listInsertOrdenCompra = [];
    if (obj.error)
      return listInsertOrdenCompra;
      var data = obj.payload           
      listInsertOrdenCompra.push({
        orden_pedido_id: data
      });
      return listInsertOrdenCompra;
  }

  /******
  insertarProductoOrdenC: Inserta un nuevo codigo de orden de compra
  Variables:
    listinsertarProductoOrdenC: contiene la respuesta del insert 
  ******/
  async insertarProductoOrdenC(obj: any){
    var url = ApiRoutes.ordenesCompra.insertarProductoOrdenCompra;
    const listinsertarProductoOrdenC = await new ComunicacionesService().getRequest(url, obj);
    try{;
      if(!listinsertarProductoOrdenC.error){
        return listinsertarProductoOrdenC;
      }else{
        throw listinsertarProductoOrdenC.payload;
      }
    }catch(error){
      return { error: true, payload: error };
    }
  }

  /******
  insertarProductoOrdenCompra: lista los datos de los productos de recepcion que se muestran en pantalla
  Variables:
    listInsertProductoOrdenCompra: contiene los datos que se muestran en pantalla de los productos de recepcion
  ******/
    insertarProductoOrdenCompra(obj: any){
      var listInsertProductoOrdenCompra = [];
    if (obj.error)
      return listInsertProductoOrdenCompra;
      var data = obj.payload           
      listInsertProductoOrdenCompra.push({
        orden_pedido_id: data
      });      
    return listInsertProductoOrdenCompra;
  }

  /******
  updateDetalleOrdenCompra: Actualiza los productos de la orden de compra
  Variables:
    updateProducto: Contiene el resultado si fue exitosa la ejecucion
  ******/
  async updateDetalleOrdenCompra(obj: any){
    var url = ApiRoutes.ordenesCompra.updateDetalleOrdenCompra;
    const updateProducto = await new ComunicacionesService().getRequest(url, obj);
    try{;
      if(!updateProducto.error){
        return updateProducto;
      }else{
        throw updateProducto.payload;
      }
    }catch(error){
      return { error: true, payload: error };
    }
  }

  /******
  eliminarProductoOrdenCompra: Eliminar producto seleccionado de orden de compra
  Variables:
    deleteProducto: Contiene el resultado si fue exitosa la ejecucion
  ******/
  async eliminarProductoOrdenCompra(obj: any){
    var url = ApiRoutes.ordenesCompra.eliminarProductoOrdenCompra;
    const deleteProducto = await new ComunicacionesService().getRequest(url, obj);
    try{;
      if(!deleteProducto.error){
        return deleteProducto;
      }else{
        throw deleteProducto.payload;
      }
    }catch(error){
      return { error: true, payload: error };
    }
  }

  /******
  enviarCorreo: Obtiene datos para envio de correo
  Variables:
    enviarCorreos: Contiene el resultado al enviar el correo
  ******/
  async enviarCorreo(to: any, ruta_archivo:any, nombre_archivo: any, subject: any, mensaje: any, emailContestar: any){
    var url = ApiRoutes.ordenesCompra.enviarCorreo;
    var data = {to: to,
                ruta_archivo: ruta_archivo,
                nombre_archivo: nombre_archivo,
                subject: subject,
                mensaje: mensaje,
                emailContestar: emailContestar};
    const enviarCorreos = await new ComunicacionesService().getRequest(url, data);
    try{;
      if(!enviarCorreos.error){
        return enviarCorreos;
      }else{
        throw enviarCorreos.payload;
      }
    }catch(error){
      return { error: true, payload: error };
    }    
  }
 

  /******
  updateEstadoOrdenCompra: Obtiene datos para actualizar estado orden de compra
  Variables:
    updateEstadoOrdenCompra: Contiene el resultado de actualizar el estado OC
  ******/
  async updateEstadoOrdenCompra(codigoOrdenCompra: any, estadoSeleccion: any){
    var url = ApiRoutes.ordenesCompra.updateEstadoOrdenCompra;
    var data = {
      idOrdenCompra: codigoOrdenCompra,
      estado: estadoSeleccion
    }    
    const updateEstadoOrdenCompra = await new ComunicacionesService().getRequest(url, data);
    try{;
      if(!updateEstadoOrdenCompra.error){
        return updateEstadoOrdenCompra;
      }else{
        throw updateEstadoOrdenCompra.payload;
      }
    }catch(error){
      return { error: true, payload: error };
    }
  }

  /******
  insertarOrdenCompraLogs: lista los datos de los productos de recepcion que se muestran en pantalla
  Variables:
    insertarOrdenCompraLogs: contiene los datos que se muestran en pantalla de los productos de recepcion
  ******/
  async insertarOrdenCompraLogs(obj: any){
    console.log("insertarOrdenCompraLogs Service --------------------------------- ",obj);
    
    var url = ApiRoutes.ordenesCompra.insertarOrdenCompraLogs;
    const insertarOrdenCompraLogs = await new ComunicacionesService().getRequest(url, obj);
    try{;
      if(!insertarOrdenCompraLogs.error){
        return insertarOrdenCompraLogs;
      }else{
        throw insertarOrdenCompraLogs.payload;
      }
    }catch(error){
      return { error: true, payload: error };
    }
  }

  /******
  obtenerLogsOrdenesCompras: obtiene los datos a enviar a consultar
  Variables:
    listarLogsOrdenesCompras: contiene el log detallado de las ordenes de compra
  ******/
  async obtenerLogsOrdenesCompras(obj: any){    
    var data = {obj: obj};
    var url = ApiRoutes.ordenesCompra.listarLogsOrdenesCompras;
      const listarLogsOrdenesCompras = await new ComunicacionesService().getRequest(url, data);
        try{;
          if(!listarLogsOrdenesCompras.error){
            return listarLogsOrdenesCompras;
          }else{
            throw listarLogsOrdenesCompras.payload;
          }
        }catch(error){
          return { error: true, payload:error };
        }
  }

  /******
  listarLogsOrdenesCompras: lista los datos de los productos de recepcion que se muestran en pantalla
  Variables:
    listarLogsOrdenesCompras: contiene los datos que se muestran en pantalla de los productos de recepcion
  ******/
  async listarLogsOrdenesCompras(obj: any){
    var listarLogsOrdenesCompras = [];
      if (obj.error)
        return listarLogsOrdenesCompras;
      for(var data of obj.payload.rows){
        listarLogsOrdenesCompras.push({
          orden_compra_id: data.orden_compra_id,
          usuario: data.usuario,
          fecha: data.fecha, 
          funcion: data.detalle,
          codigo_producto: data.codigo_producto,
          anterior: data.anterior,
          actual: data.actual
        });
      }
       return listarLogsOrdenesCompras;
  }

  /******
  obtenerOrdenCompra: obtiene los datos para enviar a la consulta
  Variables:
    listarOrdenCompra: contiene la orden compra consultada
  ******/
  async listarOrdenCompra(obj: any){
    var url = ApiRoutes.ordenesCompra.listarOrdenCompra;
    console.log();
    
      const listarOrdenCompra = await new ComunicacionesService().getRequest(url, obj);
        try{;
          if(!listarOrdenCompra.error){
            return listarOrdenCompra;
          }else{
            throw listarOrdenCompra.payload;
          }
        }catch(error){
          return { error: true, payload:error };
        }
  }

  // /******
  // listarOrdenCompra: lista los datos de una orden de compra
  // Variables:
  //   listarOrdenCompra: contiene los datos que se muestran en pantalla
  // ******/
  // async listarOrdenCompra(obj: any){
  //   var listarOrdenCompra = [];    
  //     if (obj.error)
  //       return listarOrdenCompra;
  //     for(var data of obj.payload.rows){
  //       listarOrdenCompra.push({
  //         numero_orden: data.numero_orden,
  //         empresa_id: data.empresa_id,
  //         codigo_proveedor_id: data.codigo_proveedor_id, 
  //         tipo_id_destino: data.tipo_id_destino,
  //         id_destino: data.id_destino,
  //         direccion_destino: data.direccion_destino,
  //         nombre_destino: data.nombre_destino,
  //         tipo_id_tercero: data.tipo_id_tercero,
  //         tercero_id: data.tercero_id,
  //         nombre_tercero: data.nombre_tercero,
  //         direccion: data.direccion,
  //         telefono: data.telefono,
  //         codigo_unidad_negocio: data.codigo_unidad_negocio,
  //         descripcion: data.descripcion,
  //         imagen: data.imagen,
  //         estado: data.estado,
  //         nit: data.nit,
  //         descripcion_estado: data.descripcion_estado,
  //         sw_orden_compra_finalizada: data.sw_orden_compra_finalizada,
  //         estado_digitacion: data.estado_digitacion,
  //         observacion_contrato: data.observacion_contrato,
  //         observacion: data.observacion,
  //         usuario_id: data.usuario_id,
  //         nombre: data.nombre,
  //         subtotal: data.subtotal,
  //         valor_iva: data.valor_iva,
  //         total: data.total,
  //         fecha_registro: data.fecha_registro,
  //         fecha_recibido: data.fecha_recibido,
  //         fecha_verificado: data.fecha_verificado,
  //         tiene_ingreso_temporal: data.tiene_ingreso_temporal,
  //         bodega_destino: data.bodega_destino,
  //         empresa_destino: data.empresa_destino,
  //         centro_utilidad_destino: data.centro_utilidad_destino,
  //         descripcion_bodega_destino: data.descripcion_bodega_destino,
  //         ubicacion_bodega_destino: data.ubicacion_bodega_destino,
  //         unidad_negocio_nit: data.unidad_negocio_nit
  //       });
  //     }
  //       return listarOrdenCompra;
  // }

  /*****
   * Esto es una prueba de PDF
   * ----
   * ---
   * --
   * -
   *****/

  async generarPdf(obj){
    var url = ApiRoutes.ordenesCompra.generarPdf;
    
    var data = {
      info: obj
    }
    const pdfCreat = await new ComunicacionesService().getRequest(url, obj)

    try{;
      if(!pdfCreat.error){
        return pdfCreat;
      }else{
        throw pdfCreat.payload;
      }
    }catch(error){
      return { error: true, payload: error };
    }
  }

  /** Finaliza la prueba **/ 

  async subirArchivoOrdenes(obj){
    var url = ApiRoutes.ordenesCompra.subirArchivoOrdenes;
    console.log("subirArchivoOrdenes service ------------------------ ", obj);
    
    const subirArchivoOrdenes = await new ComunicacionesService().postRequest(url, obj);
    try{;
      if(!subirArchivoOrdenes.error){
        return subirArchivoOrdenes;
      }else{
        throw subirArchivoOrdenes.payload;
      }
    }catch(error){
      return { error: true, payload:error };
    }
  }

  // async listarOrdenCompra(obj: any){
  //   var url = ApiRoutes.ordenesCompra.listarOrdenCompra;
  //   console.log();
    
  //     const listarOrdenCompra = await new ComunicacionesService().getRequest(url, obj);
  //       try{;
  //         if(!listarOrdenCompra.error){
  //           return listarOrdenCompra;
  //         }else{
  //           throw listarOrdenCompra.payload;
  //         }
  //       }catch(error){
  //         return { error: true, payload:error };
  //       }
  // }
}
