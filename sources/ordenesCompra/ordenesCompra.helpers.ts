import OrdenesComprasQuery from './ordenesCompra.query';
import Error from '../../global_helpers/error/error.helpers';
import Redis from '../../config/redis';
import { promisify } from 'util';
import Global from '../../global_helpers/global.helpers';
import TercerosQry from './../terceros/terceros.query';
import { glob } from '../../global_helpers/glob';


class OrdenesComprasHelper {
  OrdenesComprasQuery: OrdenesComprasQuery;
  Error: Error;
  redis_client:any;
  token_expiration:any;
  clave_temporal_expiracion:any;
  ttl:any;
  Glb: any;

  constructor() {
    this.OrdenesComprasQuery = new OrdenesComprasQuery();
    this.Error = new Error();
    this.redis_client = new Redis().redis_client;
    this.token_expiration = 60 * 60; //(1 hora (el valor es en segundos))
    this.clave_temporal_expiracion = 60 * 3;//3 minuto;
    this.ttl = promisify(this.redis_client.ttl).bind(this.redis_client);
    this.Glb = new Global();
  }

  tcrQry(): TercerosQry { return new TercerosQry(); }

  async obtenerProductosRecepcion(recepcionId: any, ordenCompraId: any){

    const resultado = await this.OrdenesComprasQuery.obtenerProductosRecepcion(recepcionId, ordenCompraId)
    .then(resultado =>{
      if(resultado.rows.length > 0){
        return {error:false, payload:resultado};
      }else{
        throw "Error al obtener los productos por recepcion";
      }
    })
    .catch(err => {
      return {error:true, payload:err};
    })
    return resultado;
  }

  async listarProveedores(obj: any){
    const resultado = await this.OrdenesComprasQuery.listarProveedores(obj)
    .then(resultado =>{
      return resultado;
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return resultado;
  }

  async listarTransportadoras(obj: string){
    const resultado = await this.OrdenesComprasQuery.listarTransportadoras(obj)
    .then(resultado =>{
      if(resultado.rows.length > 0){
        return {error:false, payload:resultado.rows};
      }else{
        throw "Error al obtener los productos por recepcion";
      }
    })
    .catch(err => {
      return {error:true, payload:err};
    })
    return resultado;
  }

  async listarNovedades(){
    const resultado = await this.OrdenesComprasQuery.listarNovedades()
    .then(resultado =>{
      return resultado;
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return resultado;
  }

  async listarOrdenesCompras(obj: any){
    const resultado = await this.OrdenesComprasQuery.listarOrdenesCompras(obj)
    .then(resultado => {
      return resultado;
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return resultado;
  }

  async listarOrdenes(obj: any){
    const resultado = await this.OrdenesComprasQuery.listarOrdenes(obj)
    .then(resultado => {
      return resultado;
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return resultado;
  }

  async listarUndNegocios(obj: any){
    const resultado = await this.OrdenesComprasQuery.listarUndNegocios(obj)
    .then(resultado =>{
      return resultado;
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return resultado;
  }

  async listarBodegas(obj: string){
    const resultado = await this.OrdenesComprasQuery.listarBodegas(obj)
    .then(resultado =>{
      return resultado
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return resultado;
  }

  async listarLaboratorios(obj: string){
    const resultado = await this.OrdenesComprasQuery.listarLaboratorios(obj)
    .then(resultado =>{
      return resultado
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return resultado;
  }

  async listarAllProductsOrdenes(obj: any){
    const resultado = await this.OrdenesComprasQuery.listarAllProductsOrdenes(obj)
    .then(resultado =>{
      return resultado
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return resultado;
  }

  //------Nuevos helpers

  async listaDetalleOrdenCompra(obj: any){
    const resultado = await this.OrdenesComprasQuery.listaDetalleOrdenCompra(obj)
    .then(resultado =>{
      return resultado
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return resultado;
  }

  async listaProductOrdenes(obj: any){
    const resultado = await this.OrdenesComprasQuery.listarAllProductsOrdenes(obj)
    .then(resultado =>{
      return resultado
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return resultado;
  }

  async insertarOrdenCompraDetalle(obj: any){
    const resultado = await this.OrdenesComprasQuery.insertarOrdenCompraDetalle(obj)
    .then(resultado =>{
      if(resultado > 0){
        return {error:false, payload:resultado};
      }else{
        throw "Error al obtener los productos por recepcion";
      }
    })
    .catch(err => {
      return {error:true, payload:err};
    })
    return resultado;
  }

  async insertarProductoOrdenCompra(obj: any){
    const resultado = await this.OrdenesComprasQuery.insertarProductoOrdenCompra(obj)
    .then(resultado =>{
      return {error:false, payload:resultado};
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return resultado;
  }

  async updateDetalleOrdenCompra(obj: any){
    const resultado = await this.OrdenesComprasQuery.updateDetalleOrdenCompra(obj)
    .then(resultado =>{
      if(resultado.rowCount > 0){
        return {error:false, payload:resultado};
      }else{
        throw "Error al actualizar orden de compra";
      }
    })
    .catch(err => {
      return {error:true, payload:err};
    })
    return resultado;
  }

  async eliminarProductoOrdenCompra(obj: any){
    const resultado = await this.OrdenesComprasQuery.eliminarProductoOrdenCompra(obj)
    .then(resultado =>{
      if(resultado.rowCount > 0){
        return {error:false, payload:resultado};
      }else{
        throw "Error al eliminar producto";
      }
    })
    .catch(err => {
      return {error:true, payload:err};
    })
    return resultado;
  }

  async updateEstadoOrdenCompra(obj: any){
    const resultado = await this.OrdenesComprasQuery.updateEstadoOrdenCompra(obj)
    .then(resultado =>{
      if(resultado.rowCount > 0){
        return {error:false, payload:resultado};
      }else{
        throw "Error al actualizar el estado de orden de compra";
      }
    })
    .catch(err => {
      return {error:true, payload:err};
    })
    return resultado;
  }

  async insertarOrdenCompraLogs(obj: any){
    const resultado = await this.OrdenesComprasQuery.insertarOrdenCompraLogs(obj)
    .then(resultado =>{
      return resultado
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return resultado;
  }

  async listarLogsOrdenesCompras(obj: any){
    const resultado = await this.OrdenesComprasQuery.listarLogsOrdenesCompras(obj)
    .then(resultado =>{
      return resultado;
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return resultado;
  }

  async listarOrdenCompra(obj: any){
    const resultado = await this.OrdenesComprasQuery.listarOrdenCompra(obj)
    .then(resultado =>{
      return resultado
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return resultado;
  }

  async listarBodegasPedidos(obj: any){
    const resultado = await this.OrdenesComprasQuery.listarBodegasPedidos(obj)
    .then(resultado =>{
      return resultado
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return resultado;
  }

  async gestionarOrdenesAgrupadas(params: any){
    var that = this;
    var ordenesAgrupadas = {};
    const agruparOrdenes = await this.OrdenesComprasQuery.agruparOrdenes(params);

    var parametros = {contexto : that, ordenes:agruparOrdenes, index:0, notificacion:params.notificacion, bodegasPedidos : params.bodegasPedidos};
    
    let trx = await this.Glb.crearTrx();
    const __gestionarOrdenesAgrupadas = await this.OrdenesComprasQuery.__gestionarOrdenesAgrupadas(parametros, trx)
    .then(async resultado =>{
      await trx.commit();
      return {error:false, payload:resultado}
    })
    .catch(err =>{
      console.log("eliminamos la transacion.");
      trx.rollback();
      throw {error:true, payload:err};
    })
    return __gestionarOrdenesAgrupadas
  }

  async listarObservaciones(){
    const resultado = await this.OrdenesComprasQuery.listarObservaciones()
    .then(resultado =>{
      return resultado
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return resultado;
  }

  async listarDetalleOrdenCompraConNovedades(obj: any){
    const resultado = await this.OrdenesComprasQuery.listarDetalleOrdenCompraConNovedades(obj)
    .then(resultado =>{
      return resultado
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return resultado;
  }

  async eliminarNovedad(obj: any){
    const resultado = await this.OrdenesComprasQuery.eliminarRegistroNovedad(obj)
    .then(resultado =>{
      return resultado
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return resultado;
  }

  async guardarNovedades(obj: any){
    const resultado = await this.OrdenesComprasQuery.guardarNovedades(obj)
    .then(resultado =>{
      return resultado
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return resultado;
  }

  async insertarArchivoNovedadProducto(obj: any){
    const resultado = await this.OrdenesComprasQuery.insertarArchivoNovedadProducto(obj)
    .then(resultado =>{
      return resultado
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return resultado;
  }

  async listarArchivoNovedadProducto(obj: any){
    const resultado = await this.OrdenesComprasQuery.listarArchivoNovedadProducto(obj)
    .then(resultado =>{
      return resultado
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return resultado;
  }

  async listarArchivosOrden(obj: any){
    const resultado = await this.OrdenesComprasQuery.listarArchivosOrden(obj)
    .then(resultado =>{
      return resultado
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return resultado;
  }

  async traerPDFArchivo(obj: any){
    const resultado = await this.OrdenesComprasQuery.traerPDFArchivo(obj)
    .then(resultado =>{
      return resultado
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return resultado;
  }

  async listarOrdenesCompraPendientesByProducto(obj: any){
    const resultado = await this.OrdenesComprasQuery.listarOrdenesCompraPendientesByProducto(obj)
    if(resultado.error) throw resultado;
    if(resultado.payload.length <= 0) throw {error:true,  msg: 'No se encontraron pedidos pendientes, clientes'}
    return resultado;
  }

  async listarOrdenCompraProveedor(obj: any){

    if (obj.bloquearEstados === undefined) {
      if (obj.bloquearEstados === 'true') {
        obj.bloquearEstados = true
      }else{
        obj.bloquearEstados = false
      }
    }

    let paremetros = {
      codigo_proveedor_id: obj.codigo_proveedor_id,
      bloquearestado: obj.bloquearEstados,
      empresaId: obj.empresaId,
      centroUtilidad: obj.centroUtilidadId,
      bodega: obj.bodegaId,
      termino_busqueda: obj.termino_busqueda !== undefined ? obj.termino_busqueda : '',
      filtraUnidadNegocio: obj.filtraUnidadNegocio,
      valida: obj.valida
    };

    const result = await this.OrdenesComprasQuery.listarOrdenCompraProveedor(paremetros)
    .then(result =>{
      return result
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return result;
  }

  async listarDetalleOrdenCompra(obj: any){
    const resultado = await this.OrdenesComprasQuery.listarDetalleOrdenCompra(obj)
    .then(resultado =>{
      return resultado
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return resultado;
  }

  async insertarDetalleOrdenCompra(obj:any){
    let entrar: any;
    var datos = {
      numeroOrden: obj.numeroOrden,
      nuevoLote: obj.nuevoLote || false,
      codProducto: obj.codProducto,
      cantidadSolicitada: obj.cantidadSolicitada,
      valor: obj.valor,
      iva: obj.iva,
      modificar: obj.modificar || false,
      logs: obj.log_insert || false,
      entrar: undefined, // Declarada pero sin valor asignado
      itemId: '',
      empresaId: obj.empresaId,
      terminoBusqueda: obj.codProducto,
      numeroPedido: obj.numeroOrden
    };

    let productosBloqueo = await this.OrdenesComprasQuery.consultarProductosBloqueo()
    productosBloqueo = productosBloqueo.map(item => item.codigo_producto);
    let listarOrdenCompra = await this.OrdenesComprasQuery.listarOrdenCompra(obj)

    if (listarOrdenCompra.payload[0].tiene_ingreso_temporal === 0 && listarOrdenCompra.payload[0].estado === '1') {
      entrar = true;
    } else {
      entrar = obj.estadoDocumento
      datos.itemId = obj.itemId;
    }
    entrar = true;
    let trx = await this.Glb.crearTrx();
    if (entrar) {
      if (!obj.modificar) { //!modificar

        if (!obj.nuevoLote){ // nuevoLote
          console.log("va a consultar el producto en el detalle")

        }

        await this.OrdenesComprasQuery.insertarDetalleOrdenCompra(obj, trx)
        var parametro = {
          orden_compra_id: obj.numeroOrden,
          usuario_id: obj.usuarioId,
          codigo_producto: obj.codProducto,
          tabla: 'compras_ordenes_pedidos_detalle',
          accion: '1',
          anterior: JSON.stringify({"producto":""}),
          actual: JSON.stringify({"producto":obj.codProducto}),
          detalle: JSON.stringify({"numero_orden":obj.numeroOrden,"codigo_producto":obj.codProducto,"descripcion":"adicionar_producto_orden_compra","descripcionAccion":"adicinio producto"}),
          fecha: 'now()'
        };

        if (obj.itemId !== undefined && obj.itemId !== '') {
          await this.OrdenesComprasQuery.updateItemDetalleOrdenCompra(datos, trx)
          if (!datos.logs){
            await this.OrdenesComprasQuery.insertarOrdenCompraLogs(parametro)
            await trx.commit();
            return false

          }else{
              await trx.commit();
              return false
          }
        }else{
          if (!datos.logs){
            await this.OrdenesComprasQuery.insertarOrdenCompraLogs(parametro)
            trx.commit();
            return false

          }else{
              await trx.commit();
              return false
          }
        }
      }
    }else{
      let lista_productos = await this.OrdenesComprasQuery.consultaDetalleOrdenCompra(datos)
      lista_productos = lista_productos.payload[0]
      let datos2 = {
        itemId: obj.itemId,
        ordenPedidoId: obj.numeroOrden,
        codigoProducto: obj.codProducto,
        cantidadSolicitada: obj.cantidadSolicitada,
        ultimaCompra: obj.valor,
      }
      await this.OrdenesComprasQuery.updateDetalleOrdenCompra(datos2)

      let parametros = {
        numero_orden: obj.numeroOrden,
        codigo_producto: obj.codProducto,
        cantidad_solicitada: obj.cantidadSolicitada,
        valor: obj.valor,
        descripcion: 'modificar_detalle_orden_compra',
        descripcionAccion: 'modifico (unidad y/o valor)'

      };

      let parametro2 = {
          orden_compra_id: obj.numeroOrden,
          usuario_id: obj.usuarioId,
          codigo_producto: obj.codProducto,
          tabla: 'compras_ordenes_pedidos_detalle',
          accion: '2',
          anterior: JSON.stringify({"cantidad_solicitada": lista_productos.cantidad_solicitada, "valor": lista_productos.valor}),
          detalle: JSON.stringify(parametros),
          fecha: new Date(),
          actual: '',

      };

      let cantidadAnterior = lista_productos.cantidad_solicitada;
      let valorAnterior = lista_productos.valor;

      let cantidadActual = (cantidadAnterior == lista_productos.cantidad_solicitada)?false:lista_productos.cantidad_solicitada;
      let valorActual = (valorAnterior == lista_productos.valor)?false:lista_productos.valor;

      let devolverCantidadValorActual;
      let devolverCantidadValorAnterior;
      if(cantidadActual == false && valorActual == false){
        devolverCantidadValorActual = JSON.stringify({ "mensaje" : "no hubo cambios" });
        devolverCantidadValorAnterior = JSON.stringify({"cantidad_solicitada": cantidadAnterior, "valor": valorAnterior});
      }else if(cantidadActual != false && valorActual == false){
        devolverCantidadValorActual = JSON.stringify({ "cantidad_solicitada": lista_productos.cantidad_solicitada });
        devolverCantidadValorAnterior = JSON.stringify({ "cantidad_solicitada": cantidadAnterior });
      }else if(cantidadActual == false && valorActual != false){
        devolverCantidadValorActual = JSON.stringify({ "valor": lista_productos.valor });
        devolverCantidadValorAnterior = JSON.stringify({ "valor": valorAnterior });
      }else{
        devolverCantidadValorActual = JSON.stringify({"cantidad_solicitada": lista_productos.cantidad_solicitada, "valor": lista_productos.valor});
        devolverCantidadValorAnterior = JSON.stringify({"cantidad_solicitada": cantidadAnterior, "valor": valorAnterior});
      }

      parametro2.actual = devolverCantidadValorActual;
      parametro2.anterior = devolverCantidadValorAnterior;

      await this.OrdenesComprasQuery.insertarOrdenCompraLogs(parametro2)
      await trx.commit();
      return false

    }
  }

  async insertarBodegaMovimientoTmpProducto(obj:any){
    // let trx = await this.Glb.crearTrx();
    // await this.OrdenesComprasQuery.insertarBodegaMovimientoTmpProducto(obj, trx)
    await this.OrdenesComprasQuery.insertarBodegaMovimientoTmpProducto(obj)
    // trx.commit();
    return false
  }

  async ingresarBodegaMovimientoTmpOrden(obj:any){
    // let trx = await this.Glb.crearTrx();
    await this.OrdenesComprasQuery.ingresarBodegaMovimientoTmpOrden(obj)
    // trx.commit()
    return false
  }

  async modificarAutorizacionOrdenCompras(obj:any){
    let trx = await this.Glb.crearTrx();
    await this.OrdenesComprasQuery.modificarAutorizacionOrdenCompras(obj, trx);
    await this.OrdenesComprasQuery.ingresarBodegaMovimientoTmpOrden(obj, trx)
    await trx.commit()
    return false
  }

  async listar(terminoBusquda: string, empresaId: string){
    let trcQry:TercerosQry = this.tcrQry();
    let result = await trcQry.listarProveedores(terminoBusquda, empresaId)
    return result
  }

  async listarOrdenesCompraProveedor(obj:any){

    if (obj.bloquearEstados == undefined) {
      obj.bloquearEstados = false
    }

    if (obj.centroUtilidad == undefined) {
      obj.centroUtilidad = ""
    }

    if (obj.bodega == undefined) {
      obj.bodega = ""
    }

    let codigo_proveedor_id = obj.proveedorId
    let bloquearestado = obj.bloquearEstados
    let filtraUnidadNegocio = obj.filtraUnidadNegocio

    let paremetros = {
      codigo_proveedor_id: codigo_proveedor_id,
      bloquearestado: bloquearestado,
      empresaId: obj.empresaId,
      centroUtilidad: obj.centroUtilidad,
      bodega: obj.bodega,
      termino_busqueda: (obj.terminoBusqueda === undefined ? "" : obj.terminoBusqueda),
      filtraUnidadNegocio: filtraUnidadNegocio
    }

    let result = this.OrdenesComprasQuery.listarOrdenesCompraProveedor(paremetros)
    return result
  }

  async insertarRecepcionMercancia(obj:any, trxn = null){
    

    var usuario_id = obj.usuarioId;
    var seleccionarOtros = obj.seleccionarOtros;
    if (!obj.observacion) {
      obj.observacion = "";
    }
    await this.OrdenesComprasQuery.validarRecepcionMe(obj)
    let trx = await this.Glb.crearTrx(trxn);
    let insertarC = await this.OrdenesComprasQuery.insertarRecepcionMercancia(obj, trx) // ejemplo de lo que retornaria [ { id: 42422 } ]

    let parametrosOc = {
      numero_orden: obj.orden_compra.numero_orden,
      estado: '3'
    }
    let actualizar = await this.OrdenesComprasQuery.actualizarEstadoOrdenCompra(parametrosOc, trx)

    if (!seleccionarOtros) {

      let parametrosDetOC = {numero_orden: obj.orden_compra.numero_orden, termino_busqueda: '', filtro: ''};
      let detalleOC = await this.OrdenesComprasQuery.consultarDetalleOrdenCompra(parametrosDetOC)

      let params = {
        numero_recepcion: insertarC[0].id,
        novedades_recepcion_id: null,
        cantidad_recibida: 0,
        usuario_id: obj.usuarioId,
        recepcion_mercancia: obj.orden_compra.numero_orden
      }
      await this.OrdenesComprasQuery.insertarProductosRecepcionMercancia(detalleOC, params, trx)

      let estado = '3'
      detalleOC.forEach(element => {
        if (element.cantidad_pendiente > 0) {
          estado = '1'
        }
      });
      let paramsEstadoN = {
        numero_orden: obj.orden_compra.numero_orden,
        estado: estado
      }
      await this.OrdenesComprasQuery.actualizarEstadoOrdenCompra(paramsEstadoN, trx)

      // if(!trxn) trx.rollback();
      if(!trxn) await trx.commit();
      return insertarC
    }else{
      // if(!trxn) trx.rollback();
      if(!trxn) await trx.commit();
      return insertarC
    }
  }

  async modificarProductosRecepcionMercancia(obj:any,  trxn = null){
    let trx = await this.Glb.crearTrx(trxn);
    let estadoOC = ''
    let cantPendiente = 0

    let result = await this.OrdenesComprasQuery.modificarProductosRecepcionMercancia(obj.recepcion_mercancia, obj.producto_mercancia, trx)

    if (result.length > 0) {

      let data = {
        recepcion_id: obj.recepcion_mercancia,
        numero_orden: obj.producto_mercancia.numero_orden
      }

      let resultProductos = await this.OrdenesComprasQuery.listarProductosRecepcionMercancia(data)

      resultProductos.forEach(element => {
        cantPendiente += element.cantidad_pendiente
      });

      if (cantPendiente > 0) {
        estadoOC = '6';
      } else {
        estadoOC = '3';
      }

      let paramsEstadoN = {
        numero_orden: obj.producto_mercancia.numero_orden,
        estado: estadoOC
      }

      await this.OrdenesComprasQuery.actualizarEstadoOrdenCompra(paramsEstadoN, trx)

      // if(!trxn) trx.rollback();
      if(!trxn) await trx.commit();

      return {}
    }
  }

  async finalizarRecepcionMercancia(obj:any,  trxn = null){
    let trx = await this.Glb.crearTrx(trxn);
    let estadoOC = '4';

    await this.OrdenesComprasQuery.finalizarRecepcionMercancia(obj, trx)

    if (obj.totalPendiente > 0) {
      estadoOC = '6';
    }

    let paramsEstadoN = {
      numero_orden: obj.numero_orden,
      estado: estadoOC
    }

    await this.OrdenesComprasQuery.actualizarEstadoOrdenCompra(paramsEstadoN, trx)

    // if(!trxn) trx.rollback();
    if(!trxn) await trx.commit();
  }

    async modificarObservacion(obj:any,  trxn = null){
        

        let orden_compra = await this.OrdenesComprasQuery.consultarOrdenCompra(obj.numero_orden, obj.empresaId);
        if (orden_compra.tiene_ingreso_temporal == 0 && (orden_compra.estado == '1' || orden_compra.estado == '3' || orden_compra.estado == '4' || orden_compra.estado == '6')) {
            if (obj.observacion != orden_compra.observacion) {
                let trx = await this.Glb.crearTrx(trxn);
                await this.OrdenesComprasQuery.modificarObservacion(obj.numero_orden, obj.observacion, trx)
                var parametros = {
                    observacion: obj.observacion,
                    numero_orden: obj.numero_orden,
                    descripcion: 'modificar_observacion',
                    estado: orden_compra.estado,
                    tiene_ingreso_temporal: orden_compra.tiene_ingreso_temporal,
                    descripcionAccion: 'modifico observacion'
                };

                var parametro = {
                    orden_compra_id: obj.numero_orden,
                    usuario_id: obj.usuarioId,
                    tabla: 'compras_ordenes_pedidos',
                    accion: '2',
                    anterior: JSON.stringify({"observacion": orden_compra.observacion}),
                    detalle: JSON.stringify(parametros),
                    fecha: new Date()
                };
                await this.OrdenesComprasQuery.insertarOrdenCompraLogs(parametro)

                if(!trxn) await trx.commit();

                return
            }
            // else{
                
            //     // if(!trxn) trx.rollback();
            //     return
            // }

        }
        else{
            throw {msg: !(orden_compra.tiene_ingreso_temporal == 0) ? 'La orden de compra ya se encuentra en temporal' : 'El estado actual de la orden no permite modificarla-'}
            // if(!trxn) trx.rollback();
            return
        }
    }

  async guardarBodega(obj:any,  trxn = null){
    let trx = await this.Glb.crearTrx(trxn);
    var args = obj
    var terceroDestino = args.terceroDestino || undefined
    var borrarBodega = args.borrarBodega

    var parametro = {
      orden_compra_id: terceroDestino.ordenCompraId,
      usuario_id: args.usuarioId,
      fecha: new Date(),
      anterior: '',
      accion: '',
      actual: '',
      tabla: '',
      detalle: ''
    }

    if (terceroDestino && !borrarBodega) {
      let resultado = await this.OrdenesComprasQuery.listOrdenCompraDestino_1(parametro, trx)

      if (resultado.length > 0) {
        parametro.anterior = JSON.stringify({"bodega": resultado[0].nombre_destino});
      }else{
        parametro.anterior = JSON.stringify("");
      }

      let resultado1 = await this.OrdenesComprasQuery.updateDestinoOrden(terceroDestino, trx)

      parametro.accion = resultado1.accion;

      let resultado2 = await this.OrdenesComprasQuery.listOrdenCompraDestino_1(parametro, trx)

      parametro.actual = JSON.stringify({"bodega": resultado2[0].nombre_destino});
      terceroDestino.descripcionAccion = 'Inserta Orden de Compra Destino ';

      if (parametro.accion === '2') {
          terceroDestino.descripcionAccion = 'Modifica Orden de Compra Destino ';
      }

      parametro.tabla = 'compras_ordenes_destino';
      parametro.detalle = JSON.stringify(terceroDestino);

      await this.OrdenesComprasQuery.insertarOrdenCompraLogs(parametro)

      // if(!trxn) trx.rollback();
      if(!trxn) await trx.commit();
    } else if (borrarBodega){

      let resultado = await this.OrdenesComprasQuery.listOrdenCompraDestino_1(parametro)

      parametro.anterior = JSON.stringify({"bodega": +resultado[0].nombre_destino});

      let resultado1 = await this.OrdenesComprasQuery.borrarBodegaOrden(terceroDestino.ordenCompraId, trx)

      parametro.accion = '0';
      parametro.tabla = 'compras_ordenes_destino';

      parametro.actual = "";
      terceroDestino.descripcionAccion = 'Elimina Orden de Compra Destino';
      parametro.detalle = JSON.stringify(terceroDestino);

      await this.OrdenesComprasQuery.insertarOrdenCompraLogs(parametro)

      // if(!trxn) trx.rollback();
      if(!trxn) await trx.commit();
    }
  }


}

export default OrdenesComprasHelper;
