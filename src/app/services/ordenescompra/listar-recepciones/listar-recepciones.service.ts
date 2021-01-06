import { Injectable } from '@angular/core';
import { BehaviorSubject, throwError } from 'rxjs';
import { Observable } from 'rxjs';
import * as jwt_decode from 'jwt-decode';
import ApiRoutes from '../../../lib/API_routes';
import Constants from '../../../lib/Constants';
import Texto from '../../../helpers_g/texto';
import AppHelper from '../../../helpers_g/app';
import { ComunicacionesService } from '../../comunicaciones.service';
import { collectExternalReferences } from '@angular/compiler';

@Injectable({
  providedIn: 'root'
})
export class ListarRecepcionesService {

  constructor() { }

  proveedores = [
    { name:"LABORATORIOS BAXTER SA", id:"1" },
    { name:"DIMAS SA", id:"2" },
    { name:"LABORATORIOS MANUAS SA", id:"3" },
    { name:"TECNOQUIMICAS", id:"4" },
    { name:"ACTIVE MEDICINE", id:"5" },
    { name:"LABORATORIOS BAXTER SA", id:"6" },
    { name:"DIMAS SA", id:"7" },
    { name:"LABORATORIOS MANUAS SA", id:"8" },
    { name:"TECNOQUIMICAS", id:"9" },
    { name:"ZNA", id:"10" }
  ];

  transportadores = [
    { name:"RECALAMA EN BODEGA", id:"1" },
    { name:"LAND FAST", id:"2" },
    { name:"VERSALIUS", id:"3" },
    { name:"OPERLOG", id:"4" },
    { name:"SUPPLA", id:"5" },
    { name:"DUMIAN", id:"6" },
    { name:"MULTILINEA LTDA", id:"7" },
    { name:"OPEN MARKET", id:"8" },
    { name:"TROTEX", id:"9" },
    { name:"FREVALLE", id:"10" }
  ];

  novedades = [
    { name:"PROD AVERIADO", id:"1" },
    { name:"ERROR DESCRIP PROD FACTURADO", id:"2" },
    { name:"PROD ENVIADO Y NO FACTURADO", id:"3" },
    { name:"ERROR LOTE PROD FACTURADO", id:"4" },
    { name:"PROD FACTURADO Y NO ENVIADO", id:"5" },
    { name:"NO CUMPLE POLITICA CALIDAD", id:"6" },
    { name:"ORDEN DE COMP INCOMPLETA", id:"7" },
    { name:"DIFERENCIA PRECIOS PACTADOS", id:"8" },
    { name:"PROD LLEGA SIN CRTFDO ANALISIS", id:"9" }
  ];
  

  OrdenesCompra2 = [
    { nov:"", orden:"155363", proveedor:'DUANA Y CIA LTDA', estado:'Ingresdo en bodega', observacion:'Orden Generada por documento: EFC - 417466', bodega:'BODEGA COSMITET', digitacion:'Finalizada', 'f_registro': '18-08-2020', 'f_recibida': '18-08-2020', 'f_verificacion':'18-08-2020', 'f_ingreso':'18-08-2020', 'option': "dft_action"},
    { nov:"", orden:"155359", proveedor:'COSMITET LTDA CORPORACION DE SERVICIOS MEDICOS INTERNACIONALES THEM Y COMPAÃIA LTDA', estado:'Recibida en bodega', observacion:'Orden Generada por documento: EFC - 417458', bodega:'BODEGA DUANA', digitacion:'Finalizada', 'f_registro': '18-08-2020', 'f_recibida': '18-08-2020', 'f_verificacion':'18-08-2020', 'f_ingreso':'18-08-2020', 'option': "dft_action"},
    { nov:"", orden:"155356", proveedor:'JANSSEN CILAG S.A.', estado:'Activa', observacion:'ARMENIA, 5% A 30 DIAS DESPACHAR A LA AVENIDA BOLIVAR NO 1-23', bodega:'BODEGA COSMITET', digitacion:'Finalizada', 'f_registro': '18-08-2020', 'f_recibida': '', 'f_verificacion':'', 'f_ingreso':'', 'option': "dft_action"},
    { nov:"!", orden:"155350", proveedor:'FARMA DE COLOMBIA S.A.S', estado:'Activa', observacion:'CALI, 5% A 30 DIAS DESPACHAR A LA CALLE 9BNO 42-115 CALI', bodega:'BODEGA COSMITET', digitacion:'Finalizada', 'f_registro': '18-08-2020', 'f_recibida': '', 'f_verificacion':'', 'f_ingreso':'', 'option': "dft_action"},
    { nov:"", orden:"155345", proveedor:'MAINCO MANUFACTURAS INDUSTRIAL', estado:'Activa', observacion:'2% A 30 DIAS: PENDIENTES CRD. CALLE 9A # 42 -115 CALI TEL.4882020. GERMAN TORRES', bodega:'BODEGA COSMITET', digitacion:'Finalizada', 'f_registro': '18-08-2020', 'f_recibida': '', 'f_verificacion':'', 'f_ingreso':'', 'option': "dft_action"}   
  ];

  ListadoRecepciones = [
    { Guia:"", Transportado:"155363", proveedor:'DUANA Y CIA LTDA', 'Orden Compra':'Ingresdo en bodega', Cajas:'Orden Generada por documento: EFC - 417466', Neveras:'BODEGA COSMITET', Novedad:'Finalizada', Estado: '18-08-2020', 'f_registro': '18-08-2020', 'Opciones': "dft_action"},
    { Guia:"", Transportado:"155363", proveedor:'DUANA Y CIA LTDA', 'Orden Compra':'Ingresdo en bodega', Cajas:'Orden Generada por documento: EFC - 417466', Neveras:'BODEGA COSMITET', Novedad:'Finalizada', Estado: '18-08-2020', 'f_registro': '18-08-2020', 'Opciones': "dft_action"},
    { Guia:"", Transportado:"155363", proveedor:'DUANA Y CIA LTDA', 'Orden Compra':'Ingresdo en bodega', Cajas:'Orden Generada por documento: EFC - 417466', Neveras:'BODEGA COSMITET', Novedad:'Finalizada', Estado: '18-08-2020', 'f_registro': '18-08-2020', 'Opciones': "dft_action"},
    { Guia:"", Transportado:"155363", proveedor:'DUANA Y CIA LTDA', 'Orden Compra':'Ingresdo en bodega', Cajas:'Orden Generada por documento: EFC - 417466', Neveras:'BODEGA COSMITET', Novedad:'Finalizada', Estado: '18-08-2020', 'f_registro': '18-08-2020', 'Opciones': "dft_action"},  
  ];

  listadoOrdenes = []

  detalleOrden = [
    { codigo : "1001", descripcion : "CLORURO DE SODIO REF:ARB1323 BOLSA 0.9% - (CLORURO DE SODIO) - 500ml- SOLUCION INYECTABLE- BAXTER", cantidad : "4000.0", generar_acta_tecnica : "dft_action" },
    { codigo : "1002", descripcion : "SOLUCION HARTMAN BOLSA REF: ARB2323 - (LACTATO RINGER (SOLUCION HARTMAN)) - 500ml- SOLUCION INYECTABLE- BAXTER", cantidad : "1000.0", generar_acta_tecnica : "dft_action" },
    { codigo : "1003", descripcion : "CLORURO DE SODIO REF:ARB1323 BOLSA 0.9% - (CLORURO DE SODIO) - 500ml- SOLUCION INYECTABLE- BAXTER", cantidad : "3000.0", generar_acta_tecnica : "dft_action" }
  ]

  listadoAutorizaciones = [
    { No_Orden : "01", f_ingreso : "2020-06-24", codigo_producto : "168A0010029", producto : "ACETAMINOFEN JARABE 150mg/5ml SOLUCION ORAL | FRASCO X 60ML. GEN-FAR S.A", lote : "PRDIEG", f_vencimiento : "2022-05-28", cantidad : "100", valor_compra : "598.00", valor_factura : "25000", autorizacion : "dft_action" },
    { No_Orden : "01", f_ingreso : "2020-06-24", codigo_producto : "168A0010029", producto : "ACETAMINOFEN JARABE 150mg/5ml SOLUCION ORAL | FRASCO X 60ML. GEN-FAR S.A", lote : "PRDIEG", f_vencimiento : "2022-05-28", cantidad : "100", valor_compra : "598.00", valor_factura : "25000", autorizacion : "dft_action" },
    { No_Orden : "01", f_ingreso : "2020-06-24", codigo_producto : "168A0010029", producto : "ACETAMINOFEN JARABE 150mg/5ml SOLUCION ORAL | FRASCO X 60ML. GEN-FAR S.A", lote : "PRDIEG", f_vencimiento : "2022-05-28", cantidad : "100", valor_compra : "598.00", valor_factura : "25000", autorizacion : "dft_action" },
    { No_Orden : "01", f_ingreso : "2020-06-24", codigo_producto : "168A0010029", producto : "ACETAMINOFEN JARABE 150mg/5ml SOLUCION ORAL | FRASCO X 60ML. GEN-FAR S.A", lote : "PRDIEG", f_vencimiento : "2022-05-28", cantidad : "100", valor_compra : "598.00", valor_factura : "25000", autorizacion : "dft_action" },
    { No_Orden : "01", f_ingreso : "2020-06-24", codigo_producto : "168A0010029", producto : "ACETAMINOFEN JARABE 150mg/5ml SOLUCION ORAL | FRASCO X 60ML. GEN-FAR S.A", lote : "PRDIEG", f_vencimiento : "2022-05-28", cantidad : "100", valor_compra : "598.00", valor_factura : "25000", autorizacion : "dft_action" },
    { No_Orden : "01", f_ingreso : "2020-06-24", codigo_producto : "168A0010029", producto : "ACETAMINOFEN JARABE 150mg/5ml SOLUCION ORAL | FRASCO X 60ML. GEN-FAR S.A", lote : "PRDIEG", f_vencimiento : "2022-05-28", cantidad : "100", valor_compra : "598.00", valor_factura : "25000", autorizacion : "dft_action" },
    { No_Orden : "01", f_ingreso : "2020-06-24", codigo_producto : "168A0010029", producto : "ACETAMINOFEN JARABE 150mg/5ml SOLUCION ORAL | FRASCO X 60ML. GEN-FAR S.A", lote : "PRDIEG", f_vencimiento : "2022-05-28", cantidad : "100", valor_compra : "598.00", valor_factura : "25000", autorizacion : "dft_action" },
    { No_Orden : "01", f_ingreso : "2020-06-24", codigo_producto : "168A0010029", producto : "ACETAMINOFEN JARABE 150mg/5ml SOLUCION ORAL | FRASCO X 60ML. GEN-FAR S.A", lote : "PRDIEG", f_vencimiento : "2022-05-28", cantidad : "100", valor_compra : "598.00", valor_factura : "25000", autorizacion : "dft_action" },
    { No_Orden : "01", f_ingreso : "2020-06-24", codigo_producto : "168A0010029", producto : "ACETAMINOFEN JARABE 150mg/5ml SOLUCION ORAL | FRASCO X 60ML. GEN-FAR S.A", lote : "PRDIEG", f_vencimiento : "2022-05-28", cantidad : "100", valor_compra : "598.00", valor_factura : "25000", autorizacion : "dft_action" },
    { No_Orden : "01", f_ingreso : "2020-06-24", codigo_producto : "168A0010029", producto : "ACETAMINOFEN JARABE 150mg/5ml SOLUCION ORAL | FRASCO X 60ML. GEN-FAR S.A", lote : "PRDIEG", f_vencimiento : "2022-05-28", cantidad : "100", valor_compra : "598.00", valor_factura : "25000", autorizacion : "dft_action" }
  ]

  /* ***************** INICIO MÉTODOS DE LISTAR ACTAS ***************** */

  async obtenerProveedores(){
    var url = ApiRoutes.ordenesCompra.listarProveedores;
    var data = {};
    const listRecepcion = await new ComunicacionesService().getRequest(url, data);
    try{;
      if(!listRecepcion.error){
        //this.renovarToken(obtenerCentrosUtilidadEmpresa.newToken);
        return listRecepcion;
      }else{
        throw listRecepcion.payload;
      }
    }catch(error){
      return { error: true, payload:error };
    }
  }

  async obtenerTransportadores(){
    var url = ApiRoutes.ordenesCompra.listarTransportadoras;
    var data = {};
    const listRecepcion = await new ComunicacionesService().getRequest(url, data);
    console.log("obtenerTransportadores", listRecepcion);
    try{;
      if(!listRecepcion.error){
        //this.renovarToken(obtenerCentrosUtilidadEmpresa.newToken);
        return listRecepcion;
      }else{
        throw listRecepcion.payload;
      }
    }catch(error){
      return { error: true, payload:error };
    }
  }

  async obtenerNovedades(){
    var url = ApiRoutes.ordenesCompra.listarNovedades;
    var data = {};
    const listRecepcion = await new ComunicacionesService().getRequest(url, data);
    try{;
      if(!listRecepcion.error){
        //this.renovarToken(obtenerCentrosUtilidadEmpresa.newToken);
        return listRecepcion;
      }else{
        throw listRecepcion.payload;
      }
    }catch(error){
      return { error: true, payload:error };
    }
  }

  listarprov(){
    return this.proveedores;
  }
  
  listartran(){
    return this.transportadores;
  }
  
  listarnove(){
    return this.novedades;
  }

  listarOrdenes(){
    return this.listadoOrdenes;
  }
  
  listarOrdenesCompra2(){
    return this.OrdenesCompra2;
  }
  
  obtenerDetalleOrden(){
    return this.detalleOrden;
  }

  /* ***************** FIN MÉTODOS DE LISTAR ACTAS ***************** */

  /* ***************** INICIO MÉTODOS DE LISTAR AUTORIZACIONES ***************** */

  listarproveedores(obj: any){
    var listRecepcion = [];
    var registerRecepcion = {};
    if (obj.error)
      return listRecepcion;
    for(var data of obj.payload.rows){
      registerRecepcion = {
            name: data.nombre_proveedor, 
            id: data.codigo_proveedor_id
          };
      listRecepcion.push(registerRecepcion);
    }
    return listRecepcion;
  }

  listartransportadoras(obj: any){
    var listRecepcion = [];
    var registerRecepcion = {};
    if (obj.error)
      return listRecepcion;
    for(var data of obj.payload.rows){
      registerRecepcion = {
            name: data.descripcion, 
            id: data.id
          };
      listRecepcion.push(registerRecepcion);
    }
    return listRecepcion;
  }

  listarnovedades(obj: any){
    var listRecepcion = [];
    var registerRecepcion = {};
    if (obj.error)
      return listRecepcion;
    for(var data of obj.payload.rows){
      registerRecepcion = {
            name: data.descripcion, 
            id: data.id
          };
      listRecepcion.push(registerRecepcion);
    }
    return listRecepcion;
  }

  listarRecepcionesData(obj: any){
    var listRecepcion = [];
    var registerRecepcion = {};
    if (obj.error)
      return listRecepcion;
    for(var data of obj.payload){
      registerRecepcion = {
            No_Guia: data.numero_guia, 
            Transportador: data.nombre_transportadora,
            Orden_Compra: data.numero_orden,
            Cajas: data.cantidad_cajas,
            Neveras: data.cantidad_neveras,
            Novedad: data.descripcion_novedad,
            Estado: data.descripcion_estado,
            F_Registro: data.fecha_registro,
            detalle : "dft_action"
          };
      listRecepcion.push(registerRecepcion);
    }
    return listRecepcion;
  }

  listarProuctosRecepcionesData(obj: any){
    var listproductsRecepcion = [];
    var productsRecepcion = {};
    console.log("objeto", obj);
    if (obj.error)
      return listproductsRecepcion;
    for(var data of obj.payload.rows){
      productsRecepcion = {
            codigo_producto: data.codigo_producto, 
            descripcion: data.descripcion_producto,
            cantidad: data.cantidad_solicitada,
            pendiente: data.cantidad_pendiente,
            recibida: data.cantidad_solicitada - data.cantidad_pendiente,
            novedad: data.descripcion_novedad,
            opciones: "dft_action"
          };
      listproductsRecepcion.push(productsRecepcion);
    }
    return listproductsRecepcion;
  }

  /* ***************** FIN MÉTODOS DE LISTAR AUTORIZACIONES ***************** */

  /* ***************** INICIO MÉTODOS DE LISTAR RECEPCIONES ***************** */
  async listarRecepciones(fechaInicial: any, fechaFinal: any, filtro: String){
    var url = ApiRoutes.ordenesCompra.listarRecepciones;
    var data = { fechaini: fechaInicial, fechafin: fechaFinal, filtro: filtro};
    const listRecepcion = await new ComunicacionesService().getRequest(url, data);
      try{;
        if(!listRecepcion.error){
          //this.renovarToken(obtenerCentrosUtilidadEmpresa.newToken);
          console.log(listRecepcion);
          return listRecepcion;
        }else{
          throw listRecepcion.payload;
        }
      }catch(error){
        return { error: true, payload:error };
      }
  }

  async listarProductosRecepciones(recepcionId: any, ordenCompraId: any){
    var url = ApiRoutes.ordenesCompra.listarProductosRecepciones;
    var data = {recepcionId: recepcionId, ordenCompraId: ordenCompraId};
    const listProductsRecepcion = await new ComunicacionesService().getRequest(url, data);
      try{;
        if(!listProductsRecepcion.error){
          //this.renovarToken(obtenerCentrosUtilidadEmpresa.newToken);
          console.log(listProductsRecepcion);
          return listProductsRecepcion;
        }else{
          throw listProductsRecepcion.payload;
        }
      }catch(error){
        return { error: true, payload:error };
      }
  }

  async registrarRecepcionMercancia(obj: any){
    var url = ApiRoutes.ordenesCompra.registrarRecepcionMercancia;
    const listProductsRecepcion = await new ComunicacionesService().getRequest(url, obj);
      try{;
        if(!listProductsRecepcion.error){
          //this.renovarToken(obtenerCentrosUtilidadEmpresa.newToken);
          console.log(listProductsRecepcion);
          return listProductsRecepcion;
        }else{
          throw listProductsRecepcion.payload;
        }
      }catch(error){
        return { error: true, payload:error };
      }
  }

  async modificarProductoRecepcion(obj: any, dataAdicional: any){
    var url = ApiRoutes.ordenesCompra.modificarProductoRecepcion;
    var data = {
      recepcionId: dataAdicional.recepcionId, 
      codigo_producto: obj.codigo_producto,
      novedad: dataAdicional.novedades, 
      cantidadRecibida: dataAdicional.cantidadRecibida,
      cantidadPendiente: obj.cantidad
    };
    const modifyproductRecepcion = await new ComunicacionesService().getRequest(url, data);
      try{;
        if(!modifyproductRecepcion.error){
          //this.renovarToken(obtenerCentrosUtilidadEmpresa.newToken);
          console.log(modifyproductRecepcion);
          return modifyproductRecepcion;
        }else{
          throw modifyproductRecepcion.payload;
        }
      }catch(error){
        return { error: true, payload:error };
      }
  }

  async finalizarProductoRecepcion(recepcionId: any, cantidadPendiente: any, ordenCompraId: any){
    var url = ApiRoutes.ordenesCompra.finalizarProductoRecepcion;
    var data = {
      recepcionId: recepcionId, 
      cantidadPendiente: cantidadPendiente,
      ordenCompraId: ordenCompraId
    };
    const modifyproductRecepcion = await new ComunicacionesService().getRequest(url, data);
      try{;
        if(!modifyproductRecepcion.error){
          //this.renovarToken(obtenerCentrosUtilidadEmpresa.newToken);
          console.log(modifyproductRecepcion);
          return modifyproductRecepcion;
        }else{
          throw modifyproductRecepcion.payload;
        }
      }catch(error){
        return { error: true, payload:error };
      }
  }
}
