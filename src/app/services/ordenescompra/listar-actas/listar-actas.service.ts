import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ListarActasService {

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

  obtenerProveedores(){
    return this.proveedores;
  }

  listarOrdenes(){
    return this.listadoOrdenes;
  }
  
  obtenerDetalleOrden(){
    return this.detalleOrden;
  }

  /* ***************** FIN MÉTODOS DE LISTAR ACTAS ***************** */

  /* ***************** INICIO MÉTODOS DE LISTAR AUTORIZACIONES ***************** */

  listarAutorizaciones(){
    return this.listadoAutorizaciones;
  }

  /* ***************** FIN MÉTODOS DE LISTAR AUTORIZACIONES ***************** */

}
