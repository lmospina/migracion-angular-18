import { Injectable } from '@angular/core';
import ApiRoutes from 'src/app/lib/API_routes';
import  ComunicacionesService  from '../../comunicaciones.service';

@Injectable({
  providedIn: 'root'
})
export class ListarActasService {

  emp: any = JSON.parse(localStorage.getItem('data') || '{}');


  constructor(private comunicacionesService: ComunicacionesService) { }

  proveedores = [
    { descripcion:"LABORATORIOS BAXTER SA", id:"1" },
    { descripcion:"DIMAS SA", id:"2" },
    { descripcion:"LABORATORIOS MANUAS SA", id:"3" },
    { descripcion:"TECNOQUIMICAS", id:"4" },
    { descripcion:"ACTIVE MEDICINE", id:"5" },
    { descripcion:"LABORATORIOS BAXTER SA", id:"6" },
    { descripcion:"DIMAS SA", id:"7" },
    { descripcion:"LABORATORIOS MANUAS SA", id:"8" },
    { descripcion:"TECNOQUIMICAS", id:"9" },
    { descripcion:"ZNA", id:"10" }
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

  listadoOrdenes = [
    { orden : "1", f_ingreso : "31-10-2015 11:10:38 am", proveedor : "BAXALTA COLOMBIA S.A.S.", nit : "900783939", observacion : "----CALI, 5% A 30 DIAS DESPACHAR URGENTE A LA CLINICA REY DAVID FARMACIA SOTANO CARRERA 34 NO. 7-00 BARRIO EL TEMPLETE JOSE DAVID HERRERA URGENTE", detalle : "dft_action" },
    { orden : "2", f_ingreso : "31-10-2015 11:10:38 am", proveedor : "BAXALTA COLOMBIA S.A.S.", nit : "900783939", observacion : "----CALI, 5% A 30 DIAS DESPACHAR URGENTE A LA CLINICA REY DAVID FARMACIA SOTANO CARRERA 34 NO. 7-00 BARRIO EL TEMPLETE JOSE DAVID HERRERA URGENTE", detalle : "dft_action" },
    { orden : "3", f_ingreso : "31-10-2015 11:10:38 am", proveedor : "BAXALTA COLOMBIA S.A.S.", nit : "900783939", observacion : "----CALI, 5% A 30 DIAS DESPACHAR URGENTE A LA CLINICA REY DAVID FARMACIA SOTANO CARRERA 34 NO. 7-00 BARRIO EL TEMPLETE JOSE DAVID HERRERA URGENTE", detalle : "dft_action" },
    { orden : "4", f_ingreso : "31-10-2015 11:10:38 am", proveedor : "BAXALTA COLOMBIA S.A.S.", nit : "900783939", observacion : "----CALI, 5% A 30 DIAS DESPACHAR URGENTE A LA CLINICA REY DAVID FARMACIA SOTANO CARRERA 34 NO. 7-00 BARRIO EL TEMPLETE JOSE DAVID HERRERA URGENTE", detalle : "dft_action" },
    { orden : "5", f_ingreso : "31-10-2015 11:10:38 am", proveedor : "BAXALTA COLOMBIA S.A.S.", nit : "900783939", observacion : "----CALI, 5% A 30 DIAS DESPACHAR URGENTE A LA CLINICA REY DAVID FARMACIA SOTANO CARRERA 34 NO. 7-00 BARRIO EL TEMPLETE JOSE DAVID HERRERA URGENTE", detalle : "dft_action" },
    { orden : "6", f_ingreso : "31-10-2015 11:10:38 am", proveedor : "BAXALTA COLOMBIA S.A.S.", nit : "900783939", observacion : "----CALI, 5% A 30 DIAS DESPACHAR URGENTE A LA CLINICA REY DAVID FARMACIA SOTANO CARRERA 34 NO. 7-00 BARRIO EL TEMPLETE JOSE DAVID HERRERA URGENTE", detalle : "dft_action" },
    { orden : "7", f_ingreso : "31-10-2015 11:10:38 am", proveedor : "BAXALTA COLOMBIA S.A.S.", nit : "900783939", observacion : "----CALI, 5% A 30 DIAS DESPACHAR URGENTE A LA CLINICA REY DAVID FARMACIA SOTANO CARRERA 34 NO. 7-00 BARRIO EL TEMPLETE JOSE DAVID HERRERA URGENTE", detalle : "dft_action" },
    { orden : "8", f_ingreso : "31-10-2015 11:10:38 am", proveedor : "BAXALTA COLOMBIA S.A.S.", nit : "900783939", observacion : "----CALI, 5% A 30 DIAS DESPACHAR URGENTE A LA CLINICA REY DAVID FARMACIA SOTANO CARRERA 34 NO. 7-00 BARRIO EL TEMPLETE JOSE DAVID HERRERA URGENTE", detalle : "dft_action" },
    { orden : "9", f_ingreso : "31-10-2015 11:10:38 am", proveedor : "BAXALTA COLOMBIA S.A.S.", nit : "900783939", observacion : "----CALI, 5% A 30 DIAS DESPACHAR URGENTE A LA CLINICA REY DAVID FARMACIA SOTANO CARRERA 34 NO. 7-00 BARRIO EL TEMPLETE JOSE DAVID HERRERA URGENTE", detalle : "dft_action" },
    { orden : "10", f_ingreso : "31-10-2015 11:10:38 am", proveedor : "BAXALTA COLOMBIA S.A.S.", nit : "900783939", observacion : "----CALI, 5% A 30 DIAS DESPACHAR URGENTE A LA CLINICA REY DAVID FARMACIA SOTANO CARRERA 34 NO. 7-00 BARRIO EL TEMPLETE JOSE DAVID HERRERA URGENTE", detalle : "dft_action" },
    { orden : "11", f_ingreso : "31-10-2015 11:10:38 am", proveedor : "BAXALTA COLOMBIA S.A.S.", nit : "900783939", observacion : "----CALI, 5% A 30 DIAS DESPACHAR URGENTE A LA CLINICA REY DAVID FARMACIA SOTANO CARRERA 34 NO. 7-00 BARRIO EL TEMPLETE JOSE DAVID HERRERA URGENTE", detalle : "dft_action" },
    { orden : "12", f_ingreso : "31-10-2015 11:10:38 am", proveedor : "BAXALTA COLOMBIA S.A.S.", nit : "900783939", observacion : "----CALI, 5% A 30 DIAS DESPACHAR URGENTE A LA CLINICA REY DAVID FARMACIA SOTANO CARRERA 34 NO. 7-00 BARRIO EL TEMPLETE JOSE DAVID HERRERA URGENTE", detalle : "dft_action" },
    { orden : "13", f_ingreso : "31-10-2015 11:10:38 am", proveedor : "BAXALTA COLOMBIA S.A.S.", nit : "900783939", observacion : "----CALI, 5% A 30 DIAS DESPACHAR URGENTE A LA CLINICA REY DAVID FARMACIA SOTANO CARRERA 34 NO. 7-00 BARRIO EL TEMPLETE JOSE DAVID HERRERA URGENTE", detalle : "dft_action" },
    { orden : "14", f_ingreso : "31-10-2015 11:10:38 am", proveedor : "BAXALTA COLOMBIA S.A.S.", nit : "900783939", observacion : "----CALI, 5% A 30 DIAS DESPACHAR URGENTE A LA CLINICA REY DAVID FARMACIA SOTANO CARRERA 34 NO. 7-00 BARRIO EL TEMPLETE JOSE DAVID HERRERA URGENTE", detalle : "dft_action" },
    { orden : "15", f_ingreso : "31-10-2015 11:10:38 am", proveedor : "BAXALTA COLOMBIA S.A.S.", nit : "900783939", observacion : "----CALI, 5% A 30 DIAS DESPACHAR URGENTE A LA CLINICA REY DAVID FARMACIA SOTANO CARRERA 34 NO. 7-00 BARRIO EL TEMPLETE JOSE DAVID HERRERA URGENTE", detalle : "dft_action" },
    { orden : "16", f_ingreso : "31-10-2015 11:10:38 am", proveedor : "BAXALTA COLOMBIA S.A.S.", nit : "900783939", observacion : "----CALI, 5% A 30 DIAS DESPACHAR URGENTE A LA CLINICA REY DAVID FARMACIA SOTANO CARRERA 34 NO. 7-00 BARRIO EL TEMPLETE JOSE DAVID HERRERA URGENTE", detalle : "dft_action" },
    { orden : "17", f_ingreso : "31-10-2015 11:10:38 am", proveedor : "BAXALTA COLOMBIA S.A.S.", nit : "900783939", observacion : "----CALI, 5% A 30 DIAS DESPACHAR URGENTE A LA CLINICA REY DAVID FARMACIA SOTANO CARRERA 34 NO. 7-00 BARRIO EL TEMPLETE JOSE DAVID HERRERA URGENTE", detalle : "dft_action" },
    { orden : "18", f_ingreso : "31-10-2015 11:10:38 am", proveedor : "BAXALTA COLOMBIA S.A.S.", nit : "900783939", observacion : "----CALI, 5% A 30 DIAS DESPACHAR URGENTE A LA CLINICA REY DAVID FARMACIA SOTANO CARRERA 34 NO. 7-00 BARRIO EL TEMPLETE JOSE DAVID HERRERA URGENTE", detalle : "dft_action" },
    { orden : "19", f_ingreso : "31-10-2015 11:10:38 am", proveedor : "BAXALTA COLOMBIA S.A.S.", nit : "900783939", observacion : "----CALI, 5% A 30 DIAS DESPACHAR URGENTE A LA CLINICA REY DAVID FARMACIA SOTANO CARRERA 34 NO. 7-00 BARRIO EL TEMPLETE JOSE DAVID HERRERA URGENTE", detalle : "dft_action" },
    { orden : "20", f_ingreso : "31-10-2015 11:10:38 am", proveedor : "BAXALTA COLOMBIA S.A.S.", nit : "900783939", observacion : "----CALI, 5% A 30 DIAS DESPACHAR URGENTE A LA CLINICA REY DAVID FARMACIA SOTANO CARRERA 34 NO. 7-00 BARRIO EL TEMPLETE JOSE DAVID HERRERA URGENTE", detalle : "dft_action" },
    { orden : "21", f_ingreso : "31-10-2015 11:10:38 am", proveedor : "BAXALTA COLOMBIA S.A.S.", nit : "900783939", observacion : "----CALI, 5% A 30 DIAS DESPACHAR URGENTE A LA CLINICA REY DAVID FARMACIA SOTANO CARRERA 34 NO. 7-00 BARRIO EL TEMPLETE JOSE DAVID HERRERA URGENTE", detalle : "dft_action" }
  ]

  detalleOrden = [
    // { codigo : "1001", descripcion : "CLORURO DE SODIO REF:ARB1323 BOLSA 0.9% - (CLORURO DE SODIO) - 500ml- SOLUCION INYECTABLE- BAXTER", cantidad : "4000.0", generar_acta_tecnica : "dft_action" },
    // { codigo : "1002", descripcion : "SOLUCION HARTMAN BOLSA REF: ARB2323 - (LACTATO RINGER (SOLUCION HARTMAN)) - 500ml- SOLUCION INYECTABLE- BAXTER", cantidad : "1000.0", generar_acta_tecnica : "dft_action" },
    // { codigo : "1003", descripcion : "CLORURO DE SODIO REF:ARB1323 BOLSA 0.9% - (CLORURO DE SODIO) - 500ml- SOLUCION INYECTABLE- BAXTER", cantidad : "3000.0", generar_acta_tecnica : "dft_action" }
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

  listaProductos = [];

  /* ***************** INICIO MÉTODOS DE LISTAR ACTAS ***************** */

  async obtenerProveedores(obj:any){

    var url = ApiRoutes.actasTecnicas.listarProveedores;    
    const listarProveedores = await this.comunicacionesService.getRequest(url, obj, this.emp);
    
    try{
      if(!listarProveedores.error){

        return listarProveedores;
      }else{
        throw listarProveedores.payload;
      }
    }catch(error){
      return { error: true, payload: error };
    }
  }

  listarProveedores(obj: any){   
       
      this.proveedores = [
        { descripcion:"Seleccionar...", id:null },
      ];
      if (obj.error)
      {
        return this.proveedores;
      }
      else{
        for(var data of obj.payload.rows){
          this.proveedores.push({
            descripcion: data.nombre_proveedor,
            id: data.codigo_proveedor_id
          });
        }
        return this.proveedores;
      }      
    }

  async obtenerOrdenes(obj)
  {    
    var url = ApiRoutes.actasTecnicas.listarActasTecnicas;
    const listarActasTecnicas = await this.comunicacionesService.getRequest(url, obj, this.emp);
    
      try{
        if(!listarActasTecnicas.error){
          return listarActasTecnicas;
        }else{
          throw listarActasTecnicas.payload;
        }
      }catch(error){
        return { error: true, payload: error };
      }
  }

   //--Se le realizo una modificacion para obtener mas informacion
  /******
  listarOrdenes: lista los datos de las ordenes que se muestran en pantalla
  Variables:
    listOrdenCompra: contiene los datos que se muestran en pantalla de las ordenes
  ******/
    listarOrdenes(obj: any){
      
      this.listadoOrdenes = [];
      if (obj.error)
      {
        return this.listadoOrdenes;
      }
      else{
        for(var data of obj.payload.rows){
          this.listadoOrdenes.push({
            orden : data.numero_orden, 
            f_ingreso : data.fecha_registro,
            proveedor : data.nombre_tercero,
            nit : data.tercero_id,
            observacion : data.observaciones,
            detalle : "dft_action" 
          });
        }
        return this.listadoOrdenes;
      }      
    }
  
  listarOrdenesCompra2(){
    return this.OrdenesCompra2;
  }
  
  async obtenerDetalleOrden(obj){
    // return this.detalleOrden;

    
    var url = ApiRoutes.actasTecnicas.listarDetalleOrden;

    const detallesOrdenes = await this.comunicacionesService.getRequest(url, obj, this.emp);
    console.log("consulta en listarDetalleOrden XDXDXD>> ", detallesOrdenes);
    
    
      try{
        if(!detallesOrdenes.error){
          // return detallesOrdenes;
          return this.listarDetalleOrden(detallesOrdenes)
        }else{
          throw detallesOrdenes.payload;
        }
      }catch(error){
        return { error: true, payload: error };
      }
  }

  
  listarDetalleOrden(detallesOrdenes)
  {
    this.detalleOrden =[];
    if (detallesOrdenes.error)
      {
        return this.detalleOrden;
      }
      else{
        for(var data of detallesOrdenes.payload.rows){
          this.detalleOrden.push({
            codigo : data.codigo_producto,
            descripcion : data.descripcion,
            cantidad : data.numero_unidades,
            generar_acta_tecnica : (data.estado_acta == '0' ? "dft_action": "dft_inaction"),
            Generar_PDF:  (data.estado_acta == '0' ? "PDF_inaction": "PDF_action")
          });
        }

    console.log("detalleOrden >>> ", this.detalleOrden);

        return this.detalleOrden;
      }      

  }
 
async obtenerListarProducto(obj){
    // return this.detalleOrden;   
   
    var url = ApiRoutes.actasTecnicas.listarProducto;

    const listaProducto = await this.comunicacionesService.getRequest(url, obj, this.emp);
   
      try{
        if(!listaProducto.error){
          return listaProducto.payload.rows;
          // return this.listarDetalleOrden(listaProducto)
        }else{
          throw listaProducto.payload;
        }
      }catch(error){
        return { error: true, payload: error };
      }
  }

  async guardarActa(obj){
    // return this.detalleOrden;
   
    var url = ApiRoutes.actasTecnicas.guardarActa;

    const actaGuardada = await this.comunicacionesService.postRequest(url, obj, this.emp);
    console.log("actaGuardada en servicio >>> ", actaGuardada);
    
   
      try{
        if(!actaGuardada.error){
          return actaGuardada;
          // return this.listarDetalleOrden(listaProducto)
        }else{
          throw actaGuardada.payload;
        }
      }catch(error){
        return { error: true, payload: error };
      }
  }

  async getProductoActaTecnica(obj){
    // return this.detalleOrden;
   
    var url = ApiRoutes.actasTecnicas.getProductoActaTecnica;
    

    const getProductoActaTecnica = await this.comunicacionesService.getRequest(url, obj, this.emp);   
      try{
        if(!getProductoActaTecnica.error){
          return getProductoActaTecnica;
        }else{
          throw getProductoActaTecnica.payload;
        }
      }catch(error){
        return { error: true, payload: error };
      }
  }


  async generarPdf(obj){
    // return this.detalleOrden;
   
    var url = ApiRoutes.actasTecnicas.generarPdf;

    const generarPdf = await this.comunicacionesService.postRequest(url, obj, this.emp);    
   
      try{
        if(!generarPdf.error){
          return generarPdf;
        }else{
          throw generarPdf.payload;
        }
      }catch(error){
        return { error: true, payload: error };
      }
  }

  /* ***************** FIN MÉTODOS DE LISTAR ACTAS ***************** */

  /* ***************** INICIO MÉTODOS DE LISTAR AUTORIZACIONES ***************** */

  listarAutorizaciones(){
    return this.OrdenesCompra2;
  }

  /* ***************** FIN MÉTODOS DE LISTAR AUTORIZACIONES ***************** */

  /* ***************** INICIO MÉTODOS DE LISTAR AUTORIZACIONES ***************** */
  listarRecepciones(){
    return this.ListadoRecepciones;
  }

}
