import OrdenesComprasQuery from './ordenesCompra.query';
import Error from '../../global_helpers/error/error.helpers';
import Redis from '../../config/redis';
import { promisify } from 'util';
import Global from '../../global_helpers/global.helpers';


class OrdenesComprasHelper {
  OrdenesComprasQuery: OrdenesComprasQuery;
  Error: Error;
  redis_client:any;
  token_expiration:any;
  clave_temporal_expiracion:any;
  ttl:any;
  Global: any;

  constructor() {
    this.OrdenesComprasQuery = new OrdenesComprasQuery();
    this.Error = new Error();
    this.redis_client = new Redis().redis_client;
    this.token_expiration = 60 * 60; //(1 hora (el valor es en segundos))
    this.clave_temporal_expiracion = 60 * 3;//3 minuto;
    this.ttl = promisify(this.redis_client.ttl).bind(this.redis_client);
    this.Global = new Global();
  }

  async obtenerRegistrosRecepcion(fechaInicial: String, fechaFinal: String, filtro: String){

    const resultado = await this.OrdenesComprasQuery.obtenerRegistrosRecepcion(fechaInicial, fechaFinal, filtro)
    .then(resultado =>{
      if(resultado.rows.length > 0){
        return {error:false, payload:resultado.rows};
      }else{
        throw "Error al obtener los centros de utilidad por empresa";
      }
    })
    .catch(err => {
      return {error:true, payload:err};
    })
    return resultado;
  }

  async registrarRecepcionMercancia(obj : any){
    if (obj.status === 2){
      this.Global.transaccionDecision(true);
      // return this.Global.transaccionDecision(true);
    }else{
      const resultado = await this.OrdenesComprasQuery.registrarRecepcionMercancia(obj)
      .then(resultado =>{
        return {error:false, payload:resultado.rows};
      })
      .catch(err => {
        this.Global.transaccionDecision(false);
        return {error:true, payload:err};
      })
      return resultado;
    }
  }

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

  async modificarProductoRecepcion(obj: any){
    const resultado = await this.OrdenesComprasQuery.modificarProductoRecepcion(obj)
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

  async finalizarProductoRecepcion(obj: any){
    const resultado = await this.OrdenesComprasQuery.finalizarProductoRecepcion(obj)
    .then(resultado =>{
      return {error:false, payload:"Actualizado de manera existosa"};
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
      return resultado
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
    const __gestionarOrdenesAgrupadas = await this.OrdenesComprasQuery.__gestionarOrdenesAgrupadas(parametros)
    .then(resultado =>{
      return {error:false, payload:resultado}
    })
    .catch(err =>{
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
      filtraUnidadNegocio: obj.filtraUnidadNegocio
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
    let trx = await this.OrdenesComprasQuery.knex.transaction();
    // if (args.ordenes_compras.estado_documento === undefined) {
    //   args.ordenes_compras.estado_documento = false;
    // }

    // var numero_orden = args.ordenes_compras.numero_orden;
    // var nuevoLote = args.ordenes_compras.insert_newlote || false;
    // var codigo_producto = args.ordenes_compras.codigo_producto;
    // var cantidad_solicitada = args.ordenes_compras.cantidad_solicitada;
    // var valor = args.ordenes_compras.valor;
    // var iva = args.ordenes_compras.iva;
    // var modificar = args.ordenes_compras.modificar || false;
    // var logs = args.ordenes_compras.log_insert || false;
    // var entrar;
    // var item_id = '';
    // var empresaId = req.body.session.empresaId;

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

    if (entrar) {
      if (!obj.modificar) { //!modificar
        
        if (!obj.nuevoLote){ // nuevoLote
          console.log("va a consultar el producto en el detalle")

          // let existeProductoEnDetalle = await that.m_ordenes_compra.consultar_producto_en_detalle_orden_compra( { codigo_producto, numero_orden } );
          // if(existeProductoEnDetalle.error){
          //     res.send(G.utils.r(req.url, 'Error al consultar el detalle de la orden', 403, {orden_compra: []}));
          //     return
          // }else if(existeProductoEnDetalle.payload.length > 0){
          //     res.send(G.utils.r(req.url, 'No es posible insertar el mismo producto más de una vez en la orden de compra', 403, {orden_compra: []}));
          //     return
          // }

          // console.log("terminó de consultar el producto en el el detalle");
          // console.log(existeProductoEnDetalle);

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
            trx.commit();
            return false

          }else{
              trx.commit();
              return false
          }
        }else{
          if (!datos.logs){
            await this.OrdenesComprasQuery.insertarOrdenCompraLogs(parametro)
            trx.commit();
            return false

          }else{
              trx.commit();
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
      //si cantidadAnterior o valorAnterior == false es porque su valor no cambió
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
      trx.commit();
      return false

    }
  }
}

export default OrdenesComprasHelper;
