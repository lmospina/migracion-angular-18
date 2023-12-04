import documentosBodegasQuery from '../documentosbodegas/documentosBodegas.query'
import Error from '../../global_helpers/error/error.helpers';
import Redis from '../../config/redis';
import Global from '../../global_helpers/global.helpers';
import fcProveedores from './facturacionProveedores.query';
// import pedidosFarmaciasQuery from '../pedidosFarmacias/pedidosFarmacias.query';
import { format } from 'date-fns';


class facturacionProveedoresHelpers {
  documentosBodegasQuery: documentosBodegasQuery;
  fcProveedores: fcProveedores;
//   pedidosFarmaciasQuery: any;
  Error: Error;
  redis_client: any;
  Global: Global;

  constructor() {
    this.documentosBodegasQuery = new documentosBodegasQuery();
    this.fcProveedores = new fcProveedores();
    // this.pedidosFarmaciasQuery = new pedidosFarmaciasQuery();
    this.Error = new Error();
    this.redis_client = new Redis().redis_client;
    this.Global = new Global();

  }

  async ingresarFactura(obj){

    let trx = await this.fcProveedores.knex.transaction();

    let parametros = {
        numero_factura: obj.numeroFactura,
        empresa_id: obj.empresaId,
        empresaId: obj.empresaId,
        centro_utilidad: obj.centroUtilidadId,
        bodega: obj.bodegaId,
        codigo_proveedor_id: obj.recepciones[0].codigo_proveedor_id,
        observaciones: ' '+obj.descripcionFactura + ' ' + obj.descripcionFija,
        valor_descuento: obj.totalDescuento,
        fecha_factura: obj.fechaFactura,
        fecha_radicacion_factura: obj.fechaRadicacion,
        fecha_vencimiento: obj.fechaVencimiento,
        fecha: obj.fechaFactura,
        numero_orden: obj.recepciones.orden_pedido_id,
        usuario_id: obj.usuarioId,
        usuario: obj.usuarioId,
        terminoBusqueda: "",
        fechaInicio: "",
        fechaFin: "",
        filtro: {},
        anio: "",
        porc_ica: 0,
        porc_rtf: 0,
        porc_rtiva: 0
        // protocol,
    }

    
    let result = await this.documentosBodegasQuery.listarParametrosRetencion(parametros)    
    let parametroRetencion = result[0];
    let result2 = await this.fcProveedores.consultarTerceroProveedor(parametros)
    let result3 = await this.__impuestoProveedor(parametroRetencion, result2[0], {})

    const verificarICD = obj.recepciones[0].prefijo == 'ICD';
    const verificarBodegaDuana = obj.bodega == '03';

    parametros.porc_ica = result3.ica;
    parametros.porc_rtf = result3.rtf;
    parametros.porc_rtiva = (verificarICD || verificarBodegaDuana) ? 0 : result3.iva;

    await this.fcProveedores.ingresarFacturaCabecera(parametros, trx)

    await this.__ingresarFacturaDetalle(0, obj.recepciones, parametros)

    // trx.commit()
    trx.rollback()

    let reportefacturacion = this.__reporteFactura(parametros)
  }

  __impuestoProveedor(impuesto, impuestoProveedor, resultado){
    resultado.rtf = 0;
    resultado.ica = 0;
    resultado.iva = 0;
    if (impuesto.sw_rtf === '2' || impuesto.sw_rtf === '3')
        resultado.rtf = impuestoProveedor.porcentaje_rtf;//impuestoProveedor.porcentaje_rtf
    if (impuesto.sw_ica === '2' || impuesto.sw_ica === '3')
        resultado.ica = impuestoProveedor.porcentaje_ica;//impuestoProveedor.porcentaje_ica
    if (impuesto.sw_reteiva === '2' || impuesto.sw_reteiva === '3')
        resultado.iva = impuestoProveedor.porcentaje_reteiva;//impuestoProveedor.porcentaje_reteiva
    return resultado;
  }

  async __ingresarFacturaDetalle(index, detalle, parametros){
    var recepcioParId = 0
    let productos
    let lengthDatos = detalle.length
    let count = 0

    while (count <= lengthDatos) {
      productos = detalle[count]

      productos.recepcion_parcial_id = productos.recepcion_parcial;

      let resultado = await this.fcProveedores.detalleRecepcionParcial(productos)
      
      if(resultado[0].recepcion_parcial_id !== recepcioParId){
        recepcioParId=resultado[0].recepcion_parcial_id;
              // return G.Q.nfcall(__insertarDetalle, that, 0, resultado, parametros,transaccion);
        let result = this.__insertarDetalle(productos, parametros)
      }         
    }  
  }

  async __insertarDetalle(productos, parametros){
    productos.numero_factura = parametros.numero_factura
    productos.codigo_proveedor_id = parametros.codigo_proveedor_id;
    
    let result = await this.fcProveedores.ingresarFacturaDetalle(productos)

    return result
  }

  async __reporteFactura(parametros){
    var cabeceraFactura;
    var detalleFactura = [];
    var impuestos;
    var detalleFacturaBonificado;
    var esBonificado;
    var valores;
    var datos;
    var info_nota = {};

    let resultado = this.fcProveedores.consultarFacturaProveedor(parametros)

    cabeceraFactura = resultado;
    parametros.anio = cabeceraFactura[0].anio_factura;

    let result = await this.documentosBodegasQuery.listarParametrosRetencion(parametros)    
    // let parametroRetencion = result[0];
    impuestos = result;

    let result2 = await this.fcProveedores.consultarFacturaProveedorDetalle(parametros)

    detalleFactura = result2;

    let result3 = await this.fcProveedores.consultarFacturaProveedorDetalleBonificado(parametros)
      detalleFacturaBonificado = resultado;
      esBonificado = false;
      if (detalleFacturaBonificado != null  && detalleFacturaBonificado != undefined && detalleFacturaBonificado.length !==0 ) {
          esBonificado = true;
      }

    var valores2 = {
      Total: 0,
      porcIva: 0,
      SubTotal: 0,
      Iva: 0,
      Cantidad: 0,
      _subTotal: 0,
      _iva: 0,
      impuesto_cree: 0
    };

    let result4 = await this.__impuestos(detalleFactura, impuestos[0], valores2, cabeceraFactura[0])

    // return G.Q.nfcall(__impuestos, parametros.that, 0, detalleFactura, impuestos[0], valores, cabeceraFactura[0]);

    valores = result4;
    
    datos['cabecera'] = cabeceraFactura[0];
    datos['impuestos'] = impuestos[0];
    datos['detalle'] = detalleFactura;
    datos['detalleBonificados'] = detalleFacturaBonificado;
    datos['esBonificado'] = esBonificado;
    // datos['serverUrl'] = parametros.protocol + '://' + parametros.host + "/";
    datos['usuario'] = parametros.usuario;
    datos['valores'] = valores[0];

    let result5: any[]
    
    if(datos.cabecera.valor_nota > 0){
      //datos.cabecera.consultarNotas = arrayDatosNotas(cabeceraFactura);
      //console.log(JSON.stringify(datos.cabecera));
      // console.log("VA A MIRAR LAS PROMESAS");
      // var promesas = cabeceraFactura.map( async cabecera => {
      //     // var promesa = await G.Q.ninvoke(parametros.that.m_facturacion_proveedores, 'consultarNotaFacturaProveedor', cabecera);
      //     // return promesa.rows;
      // })  
      // console.log("LAS PROMESAS SON ***************************", promesas);
      // var resProm = await Promise.all(promesas);
      // console.log("LAS PROMESAS RESUELTAS = ",resProm);

      // return resProm
      //return G.Q.ninvoke(parametros.that.m_facturacion_proveedores, 'consultarNotaFacturaProveedor', datos['cabecera'])

      result5 = await this.fcProveedores.consultarNotaFacturaProveedor(datos['cabecera'])

    }

    if(result5.length > 0){

      let solicitudesPorNota = [];

      await this.obtenerValoresNota()
      
    }
  
  }

  async obtenerValoresNota(){

  }

//   function obtenerValoresNota(nota, datos, obtenerValoresNota){
//     //sacar el iva al valor de la nota
//     var iva_nota = parseFloat(0);
//     var subtotal_nota = parseFloat(0);
//     var valor_nota = parseFloat(0);
//     var suma = (nota[0].prefijo == 'NDC' || nota[0].prefijo == 'NDD' || nota[0].prefijo == 'EDP')?false:true;//var suma = (nota[0].prefijo == 'NDD')?true:false;

//     console.log(JSON.stringify(nota));

//     //Hay una nota, ingresa a calcular sus valores correspondiente
//     if(obtenerValoresNota){
//         console.log("-------------------------------------------------------");
//         nota.map(item => {
//             console.log("este es item = ",item);
//             item.porcentaje_gravamen = parseFloat(item.porcentaje_gravamen);
//             if(item.porcentaje_gravamen > 0){
//                 //sacar el iva de total_costo
//                 const operadorSacarBase = (parseFloat(item.porcentaje_gravamen) / 100) + 1;
//                 //iva_nota +=  Math.abs(parseFloat(item.total_costo) - (parseFloat(item.total_costo) * (((item.porcentaje_gravamen == 0 ? 0.00 : item.porcentaje_gravamen)/100) + 1)));
//                 //subtotal_nota += parseFloat(item.total_costo) - iva_nota;//item.total_costo / operadorSacarBase;
//                 //iva_nota += parseFloat(item.total_costo) - subtotal;//item.total_costo - subtotal_nota; 
//                 let sub_to = G.format.rround(parseFloat(item.total_costo) / operadorSacarBase);
//                 let nota_va = G.format.rround(parseFloat(item.total_costo) - sub_to);
//                 subtotal_nota += sub_to;
//                 iva_nota += nota_va;
//                 console.log("subtotal_nota {==============================================} ", sub_to);
//                 console.log("iva_nota {==============================================} ", nota_va);
//                 console.log("item.porcentaje_gravamen = ",item.porcentaje_gravamen," item.total_costo = ",item.total_costo);
//                 console.log("operadorSacarBase = ",operadorSacarBase, subtotal_nota, iva_nota );

//                 //subtotal = 248992 total_costo = 296300.48 || iva_nota = 296300.48 - ; 
//             }else{
//                 subtotal_nota += parseFloat(item.total_costo);
//             }
//             console.log("valor_nota ================================ ",valor_nota);
//             console.log("le va a sumar item.total_costo que es igual a = ",item.total_costo);
//             valor_nota = valor_nota + parseFloat(item.total_costo); //esto incluye iva
//             //valor_nota = valor_nota + subtotal_nota;
//             //valor_nota = valor_nota + parseFloat(item.valor_unitario * Number(item.cantidad));
//             //VALOR NOTA DEBE IR SIN IVA, SUMAR VALOR UNITARIO POR CANTIDAD Y NO TOTAL COSTO
//             console.log("y ahora valor_nota = ",valor_nota);
//         })
//     }

//     var datosNota = {
//         prefijoNota:nota[0].prefijo,
//         numeroNota:nota[0].numero,
//         subtotalNota: subtotal_nota,
//         ivaNota: iva_nota,
//         valorNota: parseFloat(valor_nota),
//         suma
//     }

//     console.log("valores nota ------------------------",datosNota)

//     return datosNota;
// }


  async __impuestos(detalle, impuesto, valores, cabecera) {
    let producto
    let lengthDatos = detalle.length
    let count = 0

    while (count <= lengthDatos) {

      producto = detalle[count]

      if (!producto) {

        if (impuesto.sw_rtf === '2' || impuesto.sw_rtf === '3')
          if (valores.subtotal >= parseFloat(impuesto.base_rtf)) {
            valores.valorRetFte = valores.subtotal * (cabecera.porcentaje_rtf / 100);
          } else {
            valores.valorRetFte = 0;
          }

        if (impuesto.sw_ica === '2' || impuesto.sw_ica === '3') {
          if (valores.subtotal >= parseFloat(impuesto.base_ica)) {
            valores.valorRetIca = valores.subtotal * (cabecera.porcentaje_ica / 100);
          } else {
            valores.valorRetIca = 0;
          }
        }

        if (impuesto.sw_reteiva === '2' || impuesto.sw_reteiva === '3')
          if (valores.IvaTotal >= parseFloat(impuesto.base_reteiva)) {
            valores.valorRetIva = valores.IvaTotal * (cabecera.porcentaje_reteiva / 100);
          } else {
            valores.valorRetIva = 0;
          }

        valores.total = ((((valores.subtotal + valores.IvaTotal) - valores.valorRetFte) - valores.valorRetIca) - valores.valorRetIva);
        return [valores]

      }

      count++
      valores.valorTotal += parseFloat(producto.valor_total_1);
      valores.porc_iva = (producto.porcentaje_gravamen / 100) + 1;
      valores.ValorSubTotal = (producto.total_costo / valores.porc_iva);
      valores.IvaProducto = producto.total_costo - valores.ValorSubTotal;
      valores.IvaTotal = parseFloat(valores.IvaTotal + (valores.IvaProducto));
      valores.subtotal += parseFloat(valores.ValorSubTotal);
    }

  }


  // function __reporteFactura(parametros, callback) {

  //   console.log("Metodo_______________________reporteFactura");
  //   var cabeceraFactura = [];
  //   var detalleFactura = [];
  //   var impuestos = [];
  //   var valores = [];
  //   var datos = [];
  //   var info_nota = {};

  //   G.Q.ninvoke(parametros.that.m_facturacion_proveedores, 'consultarFacturaProveedor', parametros).then(function(resultado) {

  //       cabeceraFactura = resultado;
  //       parametros.anio = cabeceraFactura[0].anio_factura;

  //       return G.Q.ninvoke(parametros.that.m_facturacion_proveedores, "listarParametrosRetencion", parametros);

  //   }).then(function(resultado) {

  //       impuestos = resultado;
  //       console.log("LOS IMPUESTOS ANTES = ",impuestos);
  //       return G.Q.ninvoke(parametros.that.m_facturacion_proveedores, "consultarFacturaProveedorDetalle", parametros);

  //   }).then(function(resultado) {
  //       detalleFactura = resultado;

  //       return G.Q.ninvoke(parametros.that.m_facturacion_proveedores, "consultarFacturaProveedorDetalleBonificado", parametros);

  //   }).then(function(resultado) {
  //       detalleFacturaBonificado = resultado;
  //       esBonificado = false;
  //       if (detalleFacturaBonificado != null  && detalleFacturaBonificado != undefined && detalleFacturaBonificado.length !==0 ) {
  //           esBonificado = true;
  //       }
  //       console.log("condicional en esBonificado *******************************", esBonificado);

  //       var valores = {
  //           Total: 0,
  //           porcIva: 0,
  //           SubTotal: 0,
  //           Iva: 0,
  //           Cantidad: 0,
  //           _subTotal: 0,
  //           _iva: 0,
  //           impuesto_cree: 0,
  //           Cantidad:0

  //       };

  //       return G.Q.nfcall(__impuestos, parametros.that, 0, detalleFactura, impuestos[0], valores, cabeceraFactura[0]);

  //   }).then(async function(resultado) {

  //       valores = resultado;
  //       //var datos = [];
  //       datos['cabecera'] = cabeceraFactura[0];
  //       datos['impuestos'] = impuestos[0];
  //       datos['detalle'] = detalleFactura;
  //       datos['detalleBonificados'] = detalleFacturaBonificado;
  //       datos['serverUrl'] = parametros.protocol + '://' + parametros.host + "/";
  //       datos['usuario'] = parametros.usuario;
  //       datos['valores'] = valores[0];   
        
  //       if(datos.cabecera.valor_nota > 0){
  //           //datos.cabecera.consultarNotas = arrayDatosNotas(cabeceraFactura);
  //           //console.log(JSON.stringify(datos.cabecera));
  //           console.log("VA A MIRAR LAS PROMESAS");
  //           var promesas = cabeceraFactura.map( async cabecera => {
  //               var promesa = await G.Q.ninvoke(parametros.that.m_facturacion_proveedores, 'consultarNotaFacturaProveedor', cabecera);
  //               return promesa.rows;
  //           })  
  //           console.log("LAS PROMESAS SON ***************************", promesas);
  //           var resProm = await Promise.all(promesas);
  //           console.log("LAS PROMESAS RESUELTAS = ",resProm);

  //           return resProm
  //           //return G.Q.ninvoke(parametros.that.m_facturacion_proveedores, 'consultarNotaFacturaProveedor', datos['cabecera'])
  //       }else{
  //           return {rows:[]}
  //       }
  //   })

  //   .then(res=>{
  //       console.log("RESULTADO DE consultarNotaFacturaProveedor", res);
  //       //envía un boolean. true calcula valores a raiz de nota, false, no tiene en cuenta la nota

  //       //(res != [] && res.length > 0) evalua si tiene o no notas.

  //       if(res != [] && res.length > 0){
  //           //tiene una o más notas
  //           let solicitudesPorNota = [];
  //           //obtiene un array
  //           res.map(item => {
  //               solicitudesPorNota.push(
  //                   obtenerValoresNota(item, datos, true)
  //               )


  //               //poner acá valor nota
  //           });
  //           //deja un único objeto con los valores a operar con la factura
  //           let valoresNotaUnificados = unificarValoresNota(solicitudesPorNota);
  //           console.log("valoresNotaUnificados = ",valoresNotaUnificados);
  //           datosSolicitudPago = obtenerValoresSolicitudPago(valoresNotaUnificados, datos, true);
  //           console.log("LISTADO DE LAS SOLICITUDES POR NOTA PRODUCTO DEL ARRAY",solicitudesPorNota);
  //       }else{
  //           //no tiene notas
  //           datosSolicitudPago = obtenerValoresSolicitudPago(res, datos);
  //       }
  //       //datosSolicitudPago = obtenerValoresSolicitudPago(res.rows, datos, (res != [] && res.length > 0));
  //       datos['datosSolicitudPago'] = datosSolicitudPago;
  //   })
    
  //   .then(res=>{
  //       return G.Q.nfcall(__generarReporteFactura, datos);
  //   })
    
  //   .then(function(resultado) {

  //       callback(false, resultado);

  //   }).fail(function(err) {
  //       console.log("Error reporteFacturaProveedor ", err);
  //       callback(true, err);

  //   }).done();

  // }
}



export default facturacionProveedoresHelpers;