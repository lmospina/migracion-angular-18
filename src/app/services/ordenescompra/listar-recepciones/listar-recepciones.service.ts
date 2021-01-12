import { Injectable } from '@angular/core';
import ApiRoutes from '../../../lib/API_routes';
import { ComunicacionesService } from '../../comunicaciones.service';

@Injectable({
  providedIn: 'root'
})
export class ListarRecepcionesService {

  constructor() { }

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
        return { error: true, payload:error };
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

  /******
  obtenerOrdenesCompras: obtiene las ordenes de compra
  Variables:
    listOrdenesCompras: contiene todas las ordenes de compra
  ******/
  async obtenerOrdenesCompras(codigo_proveedor_id: string){
    var url = ApiRoutes.ordenesCompra.listarOrdenesCompras;
    var data = {
      bloquearestado: false,
      empresaId: "03",
      centroUtilidad: "1",
      //filtraUnidadNegocio: undefined,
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

  /******
  obtenerProveedores: obtiene todos los proveedores
  Variables:
    listProveedores: contiene todos los poveedores
  ******/
  async obtenerProveedores(){
    var url = ApiRoutes.ordenesCompra.listarProveedores;
    var data = {};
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
  async obtenerTransportadores(){
    var url = ApiRoutes.ordenesCompra.listarTransportadoras;
    var data = {};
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

  
}
