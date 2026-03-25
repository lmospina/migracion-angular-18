import { AuditoriaContratosComponent } from '../component_modules/auditorias/auditoria-contratos/auditoria-contratos.component';
import { environment } from '../../environments/environment';

let path = "apiRoutes/";
let ordenesC = 'ListarOrdenes';
let pendientes = 'TrazabilidadPendientes';
let pedClientes = 'ListarPedidosClientes';
let rotulos = 'rotulosDespachos';
let validacionDespachos = 'validacionDespachos';
let pedFarmacias = 'ListarPedidosFarmacias';
let asignarPedidos = 'AsignarPedidos';
let separarPedidos = 'SeparacionPedidos';
let auditarPedidos = 'AuditarPedidos';
let autorizacionesProductos = 'AutorizacionesProductos';
let autorizacionesAjustes = 'AutorizacionesAjustes';
let paramProductos = 'ParametrizacionProductosClientes';
let bodegas = 'DocumentosBodegas';
let dispensacionHc = 'dispensacionHC';
let facturacionProveedores = 'facturacionProveedores';
let sincronizacionDocumentos = 'sincronizacionDocumentos';
let actasTecnicas = 'ListarActas';
let kardex = 'ListarProductos'
let auth = 'authentication';
let codificacionProductos = 'ListarCodificacionProductos'
let planillasDespacho = 'planillasDespacho'
let facturacionDespachos =  'Despacho';
let gestionTalentoHumano = 'gestionTalentoHumano';
let pqrs = 'pqrs';
let formulacionExterna = 'formulacionExterna';
let I007 = 'I007';
let E009 = 'E009';
let E003 = 'E003';
let I003 = 'I003';
let I012 = 'I012';
let I014 = 'I014';
let ABC1 = 'ABC1';
let ASC1 = 'ASC1';
let I008 = 'I008';
let I011 = 'I011';
let E017 = 'E017';
let T001 = 'T001';
let I013 = 'I013';
let I015 = 'I015';
let notasProveedores = 'notasProveedores'
let firmaPaciente = 'firmaPaciente';
let temperaturas = 'temperaturas';
let openFilesExternals = 'openFilesExternals';

//Funcion que retorna la ruta
//patam: api - para saber si se le debe incluir el 'path' o no
function ruta(ruta:string, controlador: string = '',api:boolean = true) {
    //eric riascos
    controlador += controlador ? '/' : '';
    return `${environment.baseUrlApi}${api ? path : ''}${controlador}${ruta}`;
}

const ApiRoutes = {
    authentication : {
        login: ruta('login', auth, false) ,
        logout: ruta('logout', auth, false),
        cerrarSesiones: ruta('cerrarSesiones', auth, false),
        obtenerEmpresasUsuario: ruta('obtenerEmpresas', auth, false),
        obtenerEmpresasAll: ruta('obtenerEmpresasAll', auth, false),
        obtenerBodegasCentrosUtilidadEmpresa: ruta('obtenerBodegasCentrosUtilidadEmpresa', auth, false),
        obtenerParametrizacionUsuario: ruta('obtenerParametrizacionUsuario', auth, false),
        obtenerCentrosUtilidadEmpresa: ruta('obtenerCentrosUtilidadEmpresa', auth, false),
        obtenerCentrosUtilidadUsuario: ruta('obtenerCentrosUtilidadUsuario', auth, false),
        obtenerCentrosUtilidadUsuarioEmpresa: ruta('obtenerCentrosUtilidadUsuarioEmpresa', auth, false),
        obtenerBodegasEmpresaCentroUtilidad: ruta('obtenerBodegasEmpresaCentroUtilidad', auth, false),
        enviarClaveTemporal: ruta('enviarClaveTemporal', auth, false),
        ClaveTemporalCambiarPassword: ruta('ClaveTemporalCambiarPassword', auth, false),
        cambiarPassword: ruta('cambiarPassword', auth, false)
    },
    trazabilidadPendientes:{
        listarPendientes: ruta('listarPendientes', pendientes),
        listarTrasladosId: ruta('listarTrasladosId', pendientes),
        listarPedidosDuana: ruta('listarPedidosDuana', pendientes),
        listarPedidosFarmacia: ruta('listarPedidosFarmacia', pendientes),
        listarOrdenes: ruta('listarOrdenes', pendientes),
        guardarTramitePendiente: ruta('guardarTramitePendiente', pendientes),
        actualizarTramitePendiente: ruta('actualizarTramitePendiente', pendientes),
        cargarArchivoAgotado: ruta('cargarArchivoAgotado', pendientes),
        cambiarEstadoPendiente: ruta('cambiarEstadoPendiente', pendientes),
        generarPDfUltimaEntrega: ruta('generarPDfUltimaEntrega', pendientes),
        contarPendientes: ruta('contarPendientes', pendientes),
        obtenerTopMedicamentos: ruta('obtenerTopMedicamentos', pendientes),
        obtenerTopBarriosDomicilio: ruta('obtenerTopBarriosDomicilio', pendientes),
        obtenerTopFarmaciasDomicilio: ruta('obtenerTopFarmaciasDomicilio', pendientes),
        obtenerNovedadesEntrega: ruta('obtenerNovedadesEntrega', pendientes),
        envioSms: ruta('envioSms', pendientes)
    },
    ordenesCompra : {
        listarRecepciones: ruta('obtenerRegistrosRecepcion', ordenesC),
        listarTransportadoras: ruta('listarTransportadoras', ordenesC),
        listar: ruta('listar', ordenesC),
        listarOrdenesCompraProveedor: ruta('listarOrdenesCompraProveedor', ordenesC),
        insertarRecepcionMercancia: ruta('insertarRecepcionMercancia', ordenesC),
        listarProductosRecepcionMercancia: ruta('listarProductosRecepcionMercancia', ordenesC),
        modificarProductosRecepcionMercancia: ruta('modificarProductosRecepcionMercancia', ordenesC),
        finalizarRecepcionMercancia: ruta('finalizarRecepcionMercancia', ordenesC),
        listarProveedores: ruta('listarProveedores', ordenesC),
        listarNovedades: ruta('listarNovedades', ordenesC),
        listarOrdenesCompras: ruta('listarOrdenesCompras', ordenesC),
        listarOrdenes: ruta('listarOrdenes', ordenesC),
        listarUndNegocios: ruta('listarUndNegocios', ordenesC),
        listarBodegas: ruta('listarBodegas', ordenesC),
        listarLaboratorios: ruta('listarLaboratorios', ordenesC),
        listarAllProductsOrdenes: ruta('listarAllProductsOrdenes', ordenesC),
        listaDetalleOrdenCompra: ruta('listaDetalleOrdenCompra', ordenesC),
        listaProductOrdenes: ruta('listaProductOrdenes', ordenesC),
        insertarOrdenCompraDetalle: ruta('insertarOrdenCompraDetalle', ordenesC),
        insertarProductoOrdenCompra: ruta('insertarProductoOrdenCompra', ordenesC),
        updateDetalleOrdenCompra: ruta('updateDetalleOrdenCompra', ordenesC),
        eliminarProductoOrdenCompra: ruta('eliminarProductoOrdenCompra', ordenesC),
        updateEstadoOrdenCompra: ruta('updateEstadoOrdenCompra', ordenesC),
        insertarOrdenCompraLogs: ruta('insertarOrdenCompraLogs', ordenesC),
        listarLogsOrdenesCompras: ruta('listarLogsOrdenesCompras', ordenesC),
        //--ingresado nuevos
        generarPdf: ruta('generarPdf', ordenesC),
        enviarCorreo: ruta('enviarCorreo', ordenesC),
        listarOrdenCompra: ruta('listarOrdenCompra', ordenesC),
        subirArchivoOrdenes: ruta('subirArchivoOrdenes', ordenesC),
        listarObservaciones: ruta('listarObservaciones', ordenesC),
        listarDetalleOrdenCompraConNovedades: ruta('listarDetalleOrdenCompraConNovedades', ordenesC),
        eliminarNovedad: ruta('eliminarNovedad', ordenesC),
        cargarArchivoNovedades: ruta('cargarArchivoNovedades', ordenesC),
        gestionarNovedades: ruta('gestionarNovedades', ordenesC),
        listarArchivoNovedadProducto: ruta('listarArchivoNovedadProducto', ordenesC),
        listarArchivosOrden: ruta('listarArchivosOrden', ordenesC),
        traerPDFArchivo: ruta('traerPDFArchivo', ordenesC),
        listarOrdenesCompraPendientesByProducto: ruta('listarOrdenesCompraPendientesByProducto', ordenesC),
        listarOrdenCompraProveedor: ruta('listarOrdenCompraProveedor', ordenesC),
        listarDetalleOrdenCompra: ruta('listarDetalleOrdenCompra', ordenesC),
        insertarDetalleOrdenCompra: ruta('insertarDetalleOrdenCompra', ordenesC),
        insertarBodegaMovimientoTmpProducto: ruta('insertarBodegaMovimientoTmpProducto', ordenesC),
        listarAutorizacionCompras: ruta('listarAutorizacionCompras', ordenesC),
        ingresarBodegaMovimientoTmpOrden: ruta('ingresarBodegaMovimientoTmpOrden', ordenesC),
        modificarAutorizacionCompras: ruta('modificarAutorizacionCompras', ordenesC),
        modificarObservacion: ruta('modificarObservacion', ordenesC),
        guardarBodega: ruta('guardarBodega', ordenesC),
        updateRecepcion: ruta('updateRecepcion', ordenesC),
    },

    getionarPedidosClientes : {
        listarCotizaciones: ruta('listarCotizaciones',pedClientes),
        listarClientes: ruta('listarClientes',pedClientes),
        listarVendedores: ruta('listarVendedores',pedClientes),
        listarLaboratorios: ruta('listarLaboratorios',pedClientes),
        listarProductosClientes: ruta('listarProductosClientes',pedClientes),
        validacionViabilidadProducto: ruta('validacionViabilidadProducto',pedClientes),
        insertarCotizacion: ruta('insertarCotizacion',pedClientes),
        insertarDetalleCotizacion: ruta('insertarDetalleCotizacion',pedClientes),
        consultarDetalleCotizacion: ruta('consultarDetalleCotizacion',pedClientes),
        validarDisponibilidad: ruta('validarDisponibilidad',pedClientes),
        modificarDetalleCotizacion: ruta('modificarDetalleCotizacion',pedClientes),
        eliminarProductoCotizacion: ruta('eliminarProductoCotizacion',pedClientes),
        listarPedidos: ruta('listarPedidos',pedClientes),
        modificarEstadoCotizacion: ruta('modificarEstadoCotizacion',pedClientes),
        validarDetalleCotizacion: ruta('validarDetalleCotizacion',pedClientes),
        solicitarAutorizacion: ruta('solicitarAutorizacion',pedClientes),
        consultarEstadoCotizacion: ruta('consultarEstadoCotizacion',pedClientes),
        consultarCotizacion: ruta('consultarCotizacion',pedClientes),
        consultarPedidoMultipleCliente: ruta('consultarPedidoMultipleCliente',pedClientes),
        observacionCarteraCotizacion: ruta('observacionCarteraCotizacion',pedClientes),
        confirmacionExistenciaPedido: ruta('confirmacionExistenciaPedido',pedClientes),
        validarDisponibilidadCotizacion: ruta('validarDisponibilidadCotizacion',pedClientes),
        generarPedido: ruta('generarPedido',pedClientes),
        listarPedidosPendientesByProducto: ruta('listarPedidosPendientesByProducto',pedClientes),
        actualizarCabeceraCotizacion: ruta('actualizarCabeceraCotizacion',pedClientes),
        generarPedidoMultiple: ruta('generarPedidoMultiple',pedClientes),
        eliminarCotizacion: ruta('eliminarCotizacion',pedClientes),
        generarPdfCotizacion: ruta('generarPdfCotizacion',pedClientes),
        consultarPedido: ruta('consultarPedido',pedClientes),
        modificarDetallePedido: ruta('modificarDetallePedido',pedClientes),
        consultarDetallePedido: ruta('consultarDetallePedido',pedClientes),
        observacionCarteraPedido: ruta('observacionCarteraPedido',pedClientes),
        eliminarProductoPedido: ruta('eliminarProductoPedido',pedClientes),
        generarPdfPedido: ruta('generarPdfPedido',pedClientes),
        listarFacturasPedido: ruta('listarFacturasPedido',pedClientes),
        reportePlanillaDespachoPedido: ruta('reportePlanillaDespachoPedido',pedClientes),
        actualizarEstadoPedidoValidacion: ruta('actualizarEstadoPedidoValidacion',pedClientes),
        consultarLogs: ruta('consultarLogs',pedClientes),
        cargarPoductosPlano: ruta('cargarPoductosPlano',pedClientes),
        imprimirDocumentoDespacho: ruta('imprimirDocumentoDespacho', pedClientes),
        obtenerDisponibilidadLotes: ruta('obtenerDisponibilidadLotes', pedClientes),

    },

    asginacionPedidos : {
        consultarTiposUrgencia: ruta('consultarTiposUrgencia',asignarPedidos),
        listarPedidosClientes: ruta('listarPedidosClientes',asignarPedidos),
        listarOperariosBodega: ruta('listarOperariosBodega',asignarPedidos),
        asignarResponsableCliente: ruta('asignarResponsableCliente',asignarPedidos),
        desasignarPedidoCliente: ruta('desasignarPedidoCliente',asignarPedidos),

        listarPedidosFarmacias: ruta('listarPedidosFarmacias',asignarPedidos),
        asignarResponsableFarmacias: ruta('asignarResponsableFarmacias',asignarPedidos),
        eliminarResponsablesPedidoFarmacia: ruta('eliminarResponsablesPedidoFarmacia',asignarPedidos),

        listaIndicadoresPedidos: ruta('listaIndicadoresPedidos',asignarPedidos),
    },

    separacionPedidos: {
        listaPedidosClientesOperarioBodega: ruta('listaPedidosClientesOperarioBodega',separarPedidos),
        listaPedidosFarmaciasOperarioBodega: ruta('listaPedidosFarmaciasOperarioBodega',separarPedidos),
        consultarDocumentoTemporalClientes: ruta('consultarDocumentoTemporalClientes',separarPedidos),
        consultarDocumentoTemporalFarmacias: ruta('consultarDocumentoTemporalFarmacias',separarPedidos),
        consultarDisponibilidadProducto: ruta('consultarDisponibilidadProducto',separarPedidos),
        eliminarProductoDocumentoTemporal: ruta('eliminarProductoDocumentoTemporal',separarPedidos),
        documentoTemporalClientes: ruta('documentoTemporalClientes',separarPedidos),
        documentoTemporalFarmacias: ruta('documentoTemporalFarmacias',separarPedidos),
        detalleDocumentoTemporalConValidacionCantidadIngresada: ruta('detalleDocumentoTemporalConValidacionCantidadIngresada',separarPedidos),
        obtenerDetallePedidoOperarioBodegaClientes: ruta('obtenerDetallePedidoOperarioBodegaClientes',separarPedidos),
        obtenerDetallePedidoOperarioBodegaFarmacias: ruta('obtenerDetallePedidoOperarioBodegaFarmacias',separarPedidos),
        eliminarDocumentoTemporalClientes: ruta('eliminarDocumentoTemporalClientes',separarPedidos),
        eliminarDocumentoTemporalFarmacias: ruta('eliminarDocumentoTemporalFarmacias',separarPedidos),
        consultarDocumentosUsuario: ruta('consultarDocumentosUsuario',separarPedidos),
        obtenerJustificaciones: ruta('obtenerJustificaciones',separarPedidos),
        finalizarDocumentoTemporalClientes: ruta('finalizarDocumentoTemporalClientes',separarPedidos),
        finalizarDocumentoTemporalFarmacias: ruta('finalizarDocumentoTemporalFarmacias',separarPedidos),
        justificacionPendientes: ruta('justificacionPendientes',separarPedidos),


    },


    planillasDespacho : {
        listarPlanillasDespachos: ruta('listarPlanillasDespachos', planillasDespacho),
        listarTransportadoras: ruta('listarTransportadoras', planillasDespacho),
        consultarDocumentosPlanillaDespacho: ruta('consultarDocumentosPlanillaDespacho', planillasDespacho),
        listarCentrosUtilidadbodega: ruta('listarCentrosUtilidadbodega', planillasDespacho),
        listarClientesCiudad: ruta('listarClientesCiudad', planillasDespacho),
        listarDocumentosOtrasSalidas: ruta('listarDocumentosOtrasSalidas', planillasDespacho),
        documentosDespachosPorFarmacia: ruta('documentosDespachosPorFarmacia', planillasDespacho),
        documentosDespachosPorCliente: ruta('documentosDespachosPorCliente', planillasDespacho),
        listarNumeroPrefijoOtrasSalidas: ruta('listarNumeroPrefijoOtrasSalidas', planillasDespacho),
        listarFarmaciasTerceros: ruta('listarFarmaciasTerceros', planillasDespacho),
        listarCentrosUtilidadbodegaClientes: ruta('listarCentrosUtilidadbodegaClientes', planillasDespacho),
        listarFarmaciasTercerosBodegas: ruta('listarFarmaciasTercerosBodegas', planillasDespacho),
        consultarCantidadCajaNevera: ruta('consultarCantidadCajaNevera', planillasDespacho),
        generarPlanillaDespacho: ruta('generarPlanillaDespacho', planillasDespacho),
        ingresarDocumentosPlanillaDespacho: ruta('ingresarDocumentosPlanillaDespacho', planillasDespacho),
        modificarLioDocumento: ruta('modificarLioDocumento', planillasDespacho),
        gestionarLios: ruta('gestionarLios', planillasDespacho),
        eliminarDocumentoPlanilla: ruta('eliminarDocumentoPlanilla', planillasDespacho),
        reportePlanillaDespacho: ruta('reportePlanillaDespacho', planillasDespacho),
        despacharPlanilla: ruta('despacharPlanilla', planillasDespacho),
        modificarDocumentoPlanilla: ruta('modificarDocumentoPlanilla', planillasDespacho),
        modificarPlanilla: ruta('modificarPlanilla', planillasDespacho),
        insertarRutas: ruta('insertarRutas', planillasDespacho),
        listarRutas: ruta('listarRutas', planillasDespacho),
        desactivarEstadoRutas: ruta('desactivarEstadoRutas', planillasDespacho),
    },

    gestionarPedidosFarmacias : {
        listarPedidosPendientesByProducto: ruta('listarPedidosPendientesByProducto',pedFarmacias),
        consultarTiposUrgencia: ruta('consultarTiposUrgencia',pedFarmacias),
        listarPedidos: ruta('listarPedidos',pedFarmacias),
        listarLaboratorios: ruta('listarLaboratorios',pedFarmacias),
        listarProductos: ruta('listarProductos',pedFarmacias),
        buscarUsuarioBloqueo: ruta('buscarUsuarioBloqueo',pedFarmacias),
        guardarPedidoTemporal: ruta('guardarPedidoTemporal',pedFarmacias),
        ingresarDetallePedidoTemporal: ruta('ingresarDetallePedidoTemporal',pedFarmacias),
        consultarPedidoFarmaciaTemporal: ruta('consultarPedidoFarmaciaTemporal',pedFarmacias),
        listarDetallePedidoTemporal: ruta('listarDetallePedidoTemporal',pedFarmacias),
        eliminarRegistroDetalleTemporal: ruta('eliminarRegistroDetalleTemporal',pedFarmacias),
        actualizarCabeceraTemporal: ruta('actualizarCabeceraTemporal',pedFarmacias),
        generarPedidoFarmacia: ruta('generarPedidoFarmacia',pedFarmacias),
        eliminarPedidoTemporal: ruta('eliminarPedidoTemporal',pedFarmacias),
        generarPdf: ruta('generarPdf', pedFarmacias),
        consultarPedido: ruta('consultarPedido', pedFarmacias),
        eliminarProductoDetallePedido: ruta('eliminarProductoDetallePedido', pedFarmacias),
        consultarDetallePedido: ruta('consultarDetallePedido', pedFarmacias),
        actualizarCantidadesDetallePedido: ruta('actualizarCantidadesDetallePedido', pedFarmacias),
        cargarPoductosPlano: ruta('cargarPoductosPlano', pedFarmacias),
        listarPedidosTemporales: ruta('listarPedidosTemporales', pedFarmacias),
        actualizarEstadoPedidoFarmacia: ruta('actualizarEstadoPedidoFarmacia', pedFarmacias),
        consultarLogs: ruta('consultarLogs', pedFarmacias),
        reportePlanillaDespachoPedido: ruta('reportePlanillaDespachoPedido', pedFarmacias),
        imprimirDocumentoDespacho: ruta('imprimirDocumentoDespacho', pedFarmacias),
        actualizarPedido: ruta('actualizarPedido', pedFarmacias),





    },

    actasTecnicas:{
        listarProveedores: ruta('listarProveedores', actasTecnicas),
        listarActasTecnicas: ruta('listarActasTecnicas', actasTecnicas),
        listarDetalleOrden: ruta('listarDetalleOrden', actasTecnicas),
        listarProducto: ruta('listarProducto', actasTecnicas),
        guardarActa: ruta('guardarActa', actasTecnicas),
        getProductoActaTecnica: ruta('getProductoActaTecnica', actasTecnicas),
        generarPdf: ruta('generarPdf', actasTecnicas),
    },

    kardex:{
        listarEmpresas: ruta('listarEmpresas', kardex),
        listarCentrosUtilidadEmpresa: ruta('listarCentrosUtilidadEmpresa', kardex),
        listarBodegasEmpresa: ruta('listarBodegasEmpresa', kardex),
        listarExistenciasProducto: ruta('listarExistenciasProducto', kardex),
        listarHomologacionProductos: ruta('listarHomologacionProductos', kardex),
        listarProductosMovimientos: ruta('listarProductosMovimientos', kardex),
        consultarExistenciasProducto: ruta('consultarExistenciasProducto', kardex),
        actualizarExistenciasProductos: ruta('actualizarExistenciasProductos', kardex),
        listarMovimientosLogs: ruta('listarMovimientosLogs', kardex),
        guardarExistenciaBodega: ruta('guardarExistenciaBodega', kardex),
        listarMovimientosProductos: ruta('listarMovimientosProductos', kardex),
        listarProductos: ruta('listarProductos', kardex),
        consultarLogsLotes: ruta('consultarLogsLotes', kardex),
        listarProductosUbicaciones: ruta('listarProductosUbicaciones', kardex),
        actualizarProductosUbicaciones: ruta('actualizarProductosUbicaciones', kardex),
        actualizarValidarCantidadProducto: ruta('actualizarValidarCantidadProducto', kardex),
        validaProductos: ruta('validaProductos', kardex),
        insertarProductoUbicacion: ruta('insertarProductoUbicacion', kardex),
    },

    codificacionProductos:{
        listaProductosCreadosBuscados: ruta('listaProductosCreadosBuscados', codificacionProductos),
        listarGrupos: ruta('listarGrupos', codificacionProductos),
        listarClases: ruta('listarClases', codificacionProductos),
        listarSubClases: ruta('listarSubClases', codificacionProductos),
        listarConsecutivoProducto: ruta('listarConsecutivoProducto', codificacionProductos),
        listarViasAdministracion: ruta('listarViasAdministracion', codificacionProductos),
        listarTitularInvima: ruta('listarTitularInvima', codificacionProductos),
        listarPerfilTerapeutico: ruta('listarPerfilTerapeutico', codificacionProductos),
        listarLogsProductos: ruta('listarLogsProductos', codificacionProductos),
        listarGruposClasificacion: ruta('listarGruposClasificacion', codificacionProductos),
        listarPaises: ruta('listarPaises', codificacionProductos),
        listarFabricante: ruta('listarFabricante', codificacionProductos),
        insertSubclaseMolecula: ruta('insertSubclaseMolecula', codificacionProductos),
        insertSubclaseInsumo: ruta('insertSubclaseInsumo', codificacionProductos),
        insertGrupo: ruta('insertGrupo', codificacionProductos),
        insertLaboratorio: ruta('insertLaboratorio', codificacionProductos),
        listarLaboratoriosClase: ruta('listarLaboratoriosClase', codificacionProductos),
        listarMoleculaSubclase: ruta('listarMoleculaSubclase', codificacionProductos),
        listarInsumosSubclase: ruta('listarInsumosSubclase', codificacionProductos),
        actualizaSubcalseMolecula: ruta('actualizaSubcalseMolecula', codificacionProductos),
        actualizaSubcalseInsumos: ruta('actualizaSubcalseInsumos', codificacionProductos),
        actualizaClaseLaboratorio: ruta('actualizaClaseLaboratorio', codificacionProductos),
        actualizaEstadoSubclase: ruta('actualizaEstadoSubclase', codificacionProductos),
        actualizaEstadoLaboratorio: ruta('actualizaEstadoLaboratorio', codificacionProductos),
        actualizaGrupo: ruta('actualizaGrupo', codificacionProductos),
        eliminarGrupo: ruta('eliminarGrupo', codificacionProductos),
        listarTipoProducto: ruta('listarTipoProducto', codificacionProductos),
        listarTratamientosEspci: ruta('listarTratamientosEspci', codificacionProductos),
        listarEstadoInvima: ruta('listarEstadoInvima', codificacionProductos),
        listarCUNSCP: ruta('listarCUNSCP', codificacionProductos),
        listarPrincipiosActivos: ruta('listarPrincipiosActivos', codificacionProductos),
        validarFabricante: ruta('validarFabricante', codificacionProductos),
        listarIdFabricante: ruta('listarIdFabricante', codificacionProductos),
        listarUnidadDosificacion: ruta('listarUnidadDosificacion', codificacionProductos),
        listaTiposRiesgos: ruta('listaTiposRiesgos', codificacionProductos),
        insertFabricante: ruta('insertFabricante', codificacionProductos),
        insertFactorConversional: ruta('insertFactorConversional', codificacionProductos),
        eliminarFactorCon: ruta('eliminarFactorCon', codificacionProductos),
        listarUnidadMedida: ruta('listarUnidadMedida', codificacionProductos),
        listarPresentacionComerc: ruta('listarPresentacionComerc', codificacionProductos),
        insertInsumo: ruta('insertInsumo', codificacionProductos),
        actualizaInsumo: ruta('actualizaInsumo', codificacionProductos),
        insertMedicamento: ruta('insertMedicamento', codificacionProductos),
        actualizaMedicamento: ruta('actualizaMedicamento', codificacionProductos),
        actulizaEstadoProducto: ruta('actulizaEstadoProducto', codificacionProductos),
        validaLaboratorio: ruta('validaLaboratorio', codificacionProductos),
        validaSubClaseMolecula: ruta('validaSubClaseMolecula', codificacionProductos),
        validaGrupo: ruta('validaGrupo', codificacionProductos),
        validaClaseSub: ruta('validaClaseSub', codificacionProductos),
    },


    bodegas : {
        consultarDocumentosUsuario: ruta('consultarDocumentosUsuario', bodegas),
        listarEgresos: ruta('listarEgresos', bodegas),
        listarTiposTerceros: ruta('listarTiposTerceros', bodegas),
        listarCleintesBodegas: ruta('listarCleintesBodegas', bodegas),
        listarProductosBodegas: ruta('listarProductosBodegas', bodegas),
        listarLotesDocumentos: ruta('listarLotesDocumentos', bodegas),
        newDocTemporal: ruta('newDocTemporal', bodegas),
        agregarItem: ruta('agregarItem', bodegas),
        eliminarItem: ruta('eliminarItem', bodegas),
        listarProductosAdd: ruta('listarProductosAdd', bodegas),
        crearDocumento: ruta('crearDocumento', bodegas),
        generarPDfDocumentoBodega: ruta('generarPDfDocumentoBodega', bodegas),
        listarProveedores: ruta('listarProveedores', bodegas),
        listarProductosParaAsignar: ruta('listarProductosParaAsignar', bodegas),
        listarProductosPorAutorizar: ruta('listarProductosPorAutorizar', bodegas),
        listarGetDocTemporal: ruta('listarGetDocTemporal', bodegas),
        insertItemFOC: ruta('insertItemFOC', bodegas),
        deleteItemProductoFOC: ruta('deleteItemProductoFOC', bodegas),
        deleteGetDocTemp: ruta('deleteGetDocTemp', bodegas),
        newDocTemp: ruta('newDocTemp', bodegas),
        addItemDocTemporal: ruta('addItemDocTemporal', bodegas),
        listarGetItemsDocTemporal: ruta('listarGetItemsDocTemporal', bodegas),
        eliminarProductoMovimientoBodegaTemporal: ruta('eliminarProductoMovimientoBodegaTemporal', bodegas),
        execCrearDocumento: ruta('execCrearDocumento', bodegas),
        listarTiposDocumentosBodegaEmpresa: ruta('listarTiposDocumentosBodegaEmpresa', bodegas),
        listarDocumetosTemporales: ruta('listarDocumetosTemporales', bodegas),
        eliminarGetDocTemporal: ruta('eliminarGetDocTemporal', bodegas),
        listarDocumetosGenerados: ruta('listarDocumetosGenerados', bodegas),
        crearHtmlAutorizacion: ruta('crearHtmlAutorizacion', bodegas),
        imprimirTorre: ruta('imprimirTorre', bodegas),
        listarParametrosRetencion: ruta('listarParametrosRetencion', bodegas),
        unificarDetalleOrdenCompra: ruta('unificarDetalleOrdenCompra', bodegas),
        consultarDetallePedidoClientes: ruta('consultarDetallePedidoClientes', bodegas),
        addItemDocTemporalGlobal: ruta('addItemDocTemporalGlobal', bodegas),
        newDocTemporalAlba: ruta('newDocTemporalAlba', bodegas),
        isExistenciaBodega: ruta('isExistenciaBodega', bodegas),
        integracionDocumentoDespachoAlba: ruta('integracionDocumentoDespachoAlba', bodegas),

        //E008
        detalleDocumentoAuditado: ruta('E008/detalleDocumentoAuditado', bodegas),
        imprimirDocumentoDespacho: ruta('E008/imprimirDocumentoDespacho', bodegas),
    },
    I007 : {
        // imprimirDocumentoDespacho: ruta('E008/imprimirDocumentoDespacho', bodegas),
        listarTerceros: ruta('listarTerceros', I007),
        listarPrestamos: ruta('listarPrestamos', I007),
        listarPrefijosIngresos: ruta('listarPrefijosIngresos', I007),
        validarIngresoProveedor: ruta('validarIngresoProveedor', I007),
        crearDocumento: ruta('crearDocumento', I007),
        agregarItem: ruta('agregarItem', I007),
        newDocTemporal: ruta('newDocTemporal', I007),
    },
    E009: {
        listarBodegas: ruta('listarBodegas', E009),
        consultarDetalleDevolucion: ruta('consultarDetalleDevolucion', E009),
        listarBodegaId: ruta('listarBodegaId', E009),
        newDocTemporal: ruta('newDocTemporal', E009),
        agregarItem: ruta('agregarItem', E009),
        getTipoProducto: ruta('getTipoProducto', E009),
        crearDocumento: ruta('crearDocumento', E009),
    },
    E003: {
        newDocTemporal: ruta('newDocTemporal', E003),
        agregarItem: ruta('agregarItem', E003),
        getTipoProducto: ruta('getTipoProducto', E003),
        crearDocumento: ruta('crearDocumento', E003),
        verificarAutorizacion: ruta('verificarAutorizacion', E003),
        eliminarAutorizacionCI: ruta('eliminarAutorizacionCI', E003)
    },
    I003: {
        newDocTemporal: ruta('newDocTemporal', I003),
        agregarItem: ruta('agregarItem', I003),
        getTipoProducto: ruta('getTipoProducto', I003),
        crearDocumento: ruta('crearDocumento', I003),
        verificarAutorizacion: ruta('verificarAutorizacion', I003),
        eliminarAutorizacionCI: ruta('eliminarAutorizacionCI', I003)
    },
    I012: {
        listarClientes: ruta('listarClientes', I012),
        listarFacturas: ruta('listarFacturas', I012),
        listarProductosFacturas: ruta('listarProductosFacturas', I012),
        consultarProductosDevueltos: ruta('consultarProductosDevueltos', I012),
        eliminarItem: ruta('eliminarItem', I012),
        parametrosRetencion: ruta('parametrosRetencion', I012),
        crearDocumento: ruta('crearDocumento', I012),
        agregarItem: ruta('agregarItem', I012),
        newDocTemporal: ruta('newDocTemporal', I012),
        eliminarGetDocTemporal: ruta('eliminarGetDocTemporal', I012),
    },
    I014: {
        listarClientes: ruta('listarClientes', I014),
        listarRemisiones: ruta('listarRemisiones', I014),
        listarProductosRemision: ruta('listarProductosRemision', I014),
        newDocTemporal: ruta('newDocTemporal', I014),
        consultarProductosDevueltos: ruta('consultarProductosDevueltos', I014),
        eliminarGetDocTemporal: ruta('eliminarGetDocTemporal', I014),
        crearDocumento: ruta('crearDocumento', I014),

    },
    ABC1: {
        listarAgrupar: ruta('listarAgrupar', ABC1),
        generarReporteFactura: ruta('generarReporteFactura', ABC1),
        bajaCosto: ruta('bajaCosto', ABC1),
    },
    ASC1:{

    },
    I008: {
        listarTraslados: ruta('listarTraslados', I008),
        listarProductosTraslados: ruta('listarProductosTraslados', I008),
        listarProductosValidados: ruta('listarProductosValidados', I008),
        nuevoDocTemporal: ruta('nuevoDocTemporal', I008),
        agregarItem: ruta('agregarItem', I008),
        eliminarItem: ruta('eliminarItem', I008),
        crearDocumento: ruta('crearDocumento', I008),
        eliminarDocTmp: ruta('eliminarDocTmp', I008),
        consultarTrasladoPorDocumento: ruta('consultarTrasladoPorDocumento', I008)

    },
    I011: {
        listarBodegas: ruta('listarBodegas', I011),
        listarEmpresas: ruta('listarEmpresas', I011),
        listarDevoluciones: ruta('listarDevoluciones', I011),
        consultarDetalleDevolucion: ruta('consultarDetalleDevolucion', I011),
        listarNovedades: ruta('listarNovedades', I011),
        consultarProductosValidados: ruta('consultarProductosValidados', I011),
        eliminarGetDocTemporal: ruta('eliminarGetDocTemporal', I011),
        newDocTemporal: ruta('newDocTemporal', I011),
        agregarItem: ruta('agregarItem', I011),
        eliminarItem: ruta('eliminarItem', I011),
        crearDocumento: ruta('crearDocumento', I011),
    },
    I013: {
        obtenerTiposIdPaciente: ruta('obtenerTiposIdPaciente', I013),
        buscarFormula: ruta('buscarFormula', I013),
        newDocTemp: ruta('newDocTemp', I013),
        deleteDocTemp: ruta('deleteDocTemp', I013),
        getDocTemp: ruta('getDocTemp', I013),
        createDoc: ruta('createDoc', I013),


    },
    E017:{
        listarBodegas: ruta('listarBodegas', E017),
        consultarProductosTraslados: ruta('consultarProductosTraslados', E017),
        agregarItem: ruta('agregarItem', E017),
        newDocTemporal: ruta('newDocTemporal', E017),
        crearDocumento: ruta('crearDocumento', E017),
    },
    T001:{
        obtenerCentrosUtilidadEmpresa: ruta('obtenerCentrosUtilidadEmpresa', T001),
        obtenerBodegasEmpresaCentroUtilidad: ruta('obtenerBodegasEmpresaCentroUtilidad', T001),
        listarProductos: ruta('listarProductos', T001),
        isExistenciaEnBodegaDestino: ruta('isExistenciaEnBodegaDestino', T001),
        newDocTemporal: ruta('newDocTemporal', T001),
        addItemDocTemporal: ruta('addItemDocTemporal', T001),
        listarProductosTemporal: ruta('listarProductosTemporal', T001),
        actualizarProductoTemporal: ruta('actualizarProductoTemporal', T001),
        eliminarProductoTemporal: ruta('eliminarProductoTemporal', T001),
        eliminarDocumentoTemporal: ruta('eliminarDocumentoTemporal', T001),
        crearDocumento: ruta('crearDocumento', T001),
    },
    I015: {
        listarBodegas: ruta('listarBodegas', I015),
        listarTraslados: ruta('listarTraslados', I015),
        listarProductosTraslados: ruta('listarProductosTraslados', I015),
        listarProductosValidados: ruta('listarProductosValidados', I015),
        guardarNewDocTmp: ruta('guardarNewDocTmp', I015),
        guardarProductoTmp: ruta('guardarProductoTmp', I015),
        eliminarItem: ruta('eliminarItem', I015),
        eliminarGetDocTemporal: ruta('eliminarGetDocTemporal', I015),
        crearDocumento: ruta('crearDocumento', I015),

    },

    rotulos : {
        listarClientes: ruta('listarClientes', rotulos),
        consultarDocumentosUsuario: ruta('consultarDocumentosUsuario', rotulos),
        verificarDocumentos: ruta('verificarDocumentos', rotulos),
        generarRotuloCaja: ruta('generarRotuloCaja', rotulos),


    },



    auditoriapedidos : {
        consultarDocumentosTemporalesClientes: ruta('consultarDocumentosTemporalesClientes', auditarPedidos),
        consultarDocumentosTemporalesFarmacias: ruta('consultarDocumentosTemporalesFarmacias', auditarPedidos),
        consultarDocumentosUsuario: ruta('consultarDocumentosUsuario', auditarPedidos),
        consultarDocumentoTemporalClientes: ruta('consultarDocumentoTemporalClientes',auditarPedidos),
        actualizarTipoDocumentoTemporalClientes: ruta('actualizarTipoDocumentoTemporalClientes',auditarPedidos),
        actualizarTipoDocumentoTemporalFarmacias: ruta('actualizarTipoDocumentoTemporalFarmacias',auditarPedidos),
        consultarProductosAuditados: ruta('consultarProductosAuditados',auditarPedidos),
        auditoriaProductosClientes: ruta('auditoriaProductosClientes',auditarPedidos),
        auditoriaProductosFarmacias: ruta('auditoriaProductosFarmacias',auditarPedidos),
        consultarDisponibilidadProducto: ruta('consultarDisponibilidadProducto',auditarPedidos),
        buscarItemsTemporal: ruta('buscarItemsTemporal',auditarPedidos),
        eliminarProductoDocumentoTemporal: ruta('eliminarProductoDocumentoTemporal',auditarPedidos),
        detalleDocumentoTemporalConValidacionCantidadIngresada: ruta('detalleDocumentoTemporalConValidacionCantidadIngresada',auditarPedidos),
        obtenerJustificaciones: ruta('obtenerJustificaciones',auditarPedidos),
        auditarProductoDocumentoTemporalClientes: ruta('auditarProductoDocumentoTemporalClientes',auditarPedidos),
        auditarProductoDocumentoTemporalFarmacias: ruta('auditarProductoDocumentoTemporalFarmacias',auditarPedidos),
        generarDocumentoDespachoClientes: ruta('generarDocumentoDespachoClientes',auditarPedidos),
        generarDocumentoDespachoFarmacias: ruta('generarDocumentoDespachoFarmacias',auditarPedidos),
        consultarDocumentoTemporalFarmacias: ruta('consultarDocumentoTemporalFarmacias',auditarPedidos),
        listarDespachosAuditados: ruta('listarDespachosAuditados',auditarPedidos),
        imprimirDocumentoDespacho: ruta('imprimirDocumentoDespacho',auditarPedidos),
        reportePlanillaDespachoPedido: ruta('reportePlanillaDespachoPedido',auditarPedidos),
        sincronizarDocumentoDespacho: ruta('sincronizarDocumentoDespacho',auditarPedidos),
        crearTemporalDocumentoDespacho: ruta('crearTemporalDocumentoDespacho',auditarPedidos),
        validarCajaProducto: ruta('validarCajaProducto',auditarPedidos),
        actualizarCajaDeTemporales: ruta('actualizarCajaDeTemporales',auditarPedidos),

    },

    autorizacionesProductos: {
        listarProductosBloqueados: ruta('listarProductosBloqueados',autorizacionesProductos),
        modificarAutorizacionProductos: ruta('modificarAutorizacionProductos',autorizacionesProductos),

    },

    autorizacionesAjustes: {
        obtenerDocumentosPorAutorizar: ruta('obtenerDocumentosPorAutorizar', autorizacionesAjustes),
        obtenerPermisoAutorizacionAjuste: ruta('obtenerPermisoAutorizacionAjuste', autorizacionesAjustes),
        autorizarDocumento: ruta('autorizarDocumento', autorizacionesAjustes),
        consultarItemsDocumento: ruta('consultarItemsDocumento', autorizacionesAjustes)
    },


    facturacionDespachos: {
        listarTiposTerceros: ruta('listarTiposTerceros',facturacionDespachos),
        listarClientes: ruta('listarClientes',facturacionDespachos),
        listarPedidosClientes: ruta('listarPedidosClientes',facturacionDespachos),
        imprimirDocumentoDespacho: ruta('imprimirDocumentoDespacho',facturacionDespachos),
        generarPdfPedido: ruta('generarPdfPedido',facturacionDespachos),
        generarFacturaIndividual: ruta('generarFacturaIndividual',facturacionDespachos),
        generarFacturacionGrupalPlano: ruta('generarFacturacionGrupalPlano',facturacionDespachos),
        mofidicarProductosTemporalFactFarmacias: ruta('mofidicarProductosTemporalFactFarmacias',facturacionDespachos),
        eliminararProductoTemporalFactFarmacias: ruta('eliminararProductoTemporalFactFarmacias',facturacionDespachos),
        generarFacturaAgrupada: ruta('generarFacturaAgrupada',facturacionDespachos),
        consultarDocumentosPorTipo: ruta('consultarDocumentosPorTipo',facturacionDespachos),
        procesarDespachos: ruta('procesarDespachos',facturacionDespachos),
        listarFacturasGeneradas: ruta('listarFacturasGeneradas',facturacionDespachos),
        inahilitarDespachoFactura: ruta('inahilitarDespachoFactura',facturacionDespachos),
        procesosFacturacion: ruta('procesosFacturacion',facturacionDespachos),
        generarFacturasAgrupadasEnProceso: ruta('generarFacturasAgrupadasEnProceso',facturacionDespachos),
        listarFacturasConsumoBarranquillaTemporales: ruta('listarFacturasConsumoBarranquillaTemporales',facturacionDespachos),
        listarClientesGeneral: ruta('listarClientesGeneral',facturacionDespachos),
        subirArchivo: ruta('subirArchivo',facturacionDespachos),
        subirArchivoGrupal: ruta('subirArchivoGrupal',facturacionDespachos),
        listarProductosConsumo: ruta('listarProductosConsumo',facturacionDespachos),
        eliminarTemporalFacturaConsumoBarranquilla: ruta('eliminarTemporalFacturaConsumoBarranquilla',facturacionDespachos),
        imprimirCsv: ruta('imprimirCsv',facturacionDespachos),
        listarFacturasTemporales: ruta('listarFacturasTemporales',facturacionDespachos),
        listarDocumentosPorFacturar: ruta('listarDocumentosPorFacturar',facturacionDespachos),
        consultarDetalleTemporalFacturaConsumo: ruta('consultarDetalleTemporalFacturaConsumo',facturacionDespachos),
        obtenerDetallePorFacturar: ruta('obtenerDetallePorFacturar',facturacionDespachos),
        generarTemporalFacturaConsumo: ruta('generarTemporalFacturaConsumo',facturacionDespachos),
        eliminarProductoTemporalFacturaConsumo: ruta('eliminarProductoTemporalFacturaConsumo',facturacionDespachos),
        generarFacturaXConsumo: ruta('generarFacturaXConsumo',facturacionDespachos),
        eliminarTotalTemporalFacturaConsumo: ruta('eliminarTotalTemporalFacturaConsumo',facturacionDespachos),
        obtenerPedidosClientes: ruta('obtenerPedidosClientes',facturacionDespachos),
        guardarFirma: ruta('guardarFirma',facturacionDespachos),
        generarReporteFacturaGeneradaDian: ruta('generarReporteFacturaGeneradaDian',facturacionDespachos),
        generarReporteFacturaGenerada: ruta('generarReporteFacturaGenerada',facturacionDespachos),
        // generarSincronizacionDianIndividual: ruta('generarSincronizacionDianIndividual',facturacionDespachos),
        // generarSincronizacionDianMultiple: ruta('generarSincronizacionDianMultiple',facturacionDespachos),
        generarSincronizacionDian: ruta('generarSincronizacionDian',facturacionDespachos),
        generarSincronizacionDianGrupoConsumo: ruta('generarSincronizacionDianGrupoConsumo',facturacionDespachos),



























    },

    parametrizacionProductos : {
        listarContratos: ruta('listarContratos', paramProductos),
        actualizarContrato: ruta('actualizarContrato', paramProductos),
        listarVendedor: ruta('listarVendedor', paramProductos),
        listadoProductosContrato: ruta('listadoProductosContrato', paramProductos),
        actualizarPrecioPactado: ruta('actualizarPrecioPactado', paramProductos),
        removeProduct: ruta('removeProduct', paramProductos),
        removeAllProducts: ruta('removeAllProducts', paramProductos),
        listarProductosAgregar: ruta('listarProductosAgregar',paramProductos),
        agregarProducto: ruta('agregarProducto',paramProductos),
        agregarProductoFile: ruta('agregarProductoFile',paramProductos),
        listarTercero: ruta('listarTercero',paramProductos),
        crearContrato: ruta('crearContrato', paramProductos),
        unidadNegocioActual: ruta('unidadNegocioActual', paramProductos),
        unidadNegocio: ruta('unidadNegocio',paramProductos),
        verificarEstado: ruta('verificarEstado', paramProductos),
        modificarEstado: ruta('modificarEstado', paramProductos),
    },

    dispensacionHc : {
        listarTipoDocumento: ruta('listarTipoDocumento', dispensacionHc),
        listarFarmaciasApoyo: ruta('listarFarmaciasApoyo', dispensacionHc),
        esUsuarioFarmaciaApoyo: ruta('esUsuarioFarmaciaApoyo', dispensacionHc),
        esFormulaFarmaciaApoyo: ruta('esFormulaFarmaciaApoyo', dispensacionHc),
        listarFormulas: ruta('listarFormulas', dispensacionHc),
        listarMedicamentosFormulados: ruta('listarMedicamentosFormulados', dispensacionHc),
        consultarProductoTemporal: ruta('consultarProductoTemporal', dispensacionHc),
        eliminarTemporalFormula: ruta('eliminarTemporalFormula', dispensacionHc),
        cantidadProductoTemporal: ruta('cantidadProductoTemporal', dispensacionHc),
        existenciasBodegas: ruta('existenciasBodegas', dispensacionHc),
        validarTiempoDispensacion: ruta('validarTiempoDispensacion', dispensacionHc),
        autorizarDispensacionMedicamento: ruta('autorizarDispensacionMedicamento', dispensacionHc),
        listarMedicamentosFormuladosPendientes: ruta('listarMedicamentosFormuladosPendientes', dispensacionHc),
        temporalLotes: ruta('temporalLotes', dispensacionHc),
        listarTipoFormula: ruta('listarTipoFormula', dispensacionHc),
        guardarTodoPendiente: ruta('guardarTodoPendiente', dispensacionHc),
        dispensacionNormal: ruta('dispensacionNormal', dispensacionHc),
        dispensacionPendientes: ruta('dispensacionPendientes', dispensacionHc),
        listarFormulasPendientes: ruta('listarFormulasPendientes', dispensacionHc),
        descartarProductoPendiente: ruta('descartarProductoPendiente', dispensacionHc),
        listarFormulasDomicilios: ruta('listarFormulasDomicilios', dispensacionHc),
        consultarMovimientoFormulasPaciente: ruta('consultarMovimientoFormulasPaciente', dispensacionHc),
        cancelarDomicilioJustify: ruta('cancelarDomicilioJustify', dispensacionHc),
        asignarPendientesFarmaciaApoyo: ruta('asignarPendientesFarmaciaApoyo', dispensacionHc),
        obtenerBodegasFD: ruta('obtenerBodegasFD', dispensacionHc),
        registrarEvento: ruta('registrarEvento', dispensacionHc),
        ajustarNumeroEntregaFormula: ruta('ajustarNumeroEntregaFormula', dispensacionHc),
        generarPDfPendientes: ruta('generarPDfPendientes', dispensacionHc),
        listarMedicamentosDispensados: ruta('listarMedicamentosDispensados', dispensacionHc),
        listarTodoMedicamentosDispensados: ruta('listarTodoMedicamentosDispensados', dispensacionHc),
        buscarBarrios: ruta('buscarBarrios', dispensacionHc),
        listarMedicamentosBloqueados: ruta('listarMedicamentosBloqueados', dispensacionHc),
        listarFormulaUtimaEntrega: ruta('listarFormulaUtimaEntrega', dispensacionHc),
        anularEntrega: ruta('anularEntrega', dispensacionHc),
        sincronizarDispensadosCosmitet: ruta('sincronizarDispensadosCosmitet', dispensacionHc),
        listarDispensadosSincronizar: ruta('listarDispensadosSincronizar', dispensacionHc),
        SincronizarFormulaDispensada: ruta('SincronizarFormulaDispensada', dispensacionHc),
        eliminarTmpFormula: ruta('eliminarTmpFormula', dispensacionHc),
        // listarTotalDispensacionesFormula: ruta('listarTotalDispensacionesFormula', dispensacionHc),

    },

    facturacionProveedores : {
        ingresarFactura: ruta('ingresarFactura', facturacionProveedores),
        ingresar_factura: ruta('ingresar_factura', facturacionProveedores),
        listarOrdenesCompraProveedor: ruta('listarOrdenesCompraProveedor', facturacionProveedores),
        detalleRecepcionParcial: ruta('detalleRecepcionParcial', facturacionProveedores),
        consultarFacturaProveedor: ruta('consultarFacturaProveedor', facturacionProveedores),
        reporteFactura: ruta('reporteFactura', facturacionProveedores),
        sincronizarFi: ruta('sincronizarFi', facturacionProveedores),
    },

    validacionDespachos : {
        listarTransportadoras: ruta('listarTransportadoras', validacionDespachos),
        listarRegistroEntrada: ruta('listarRegistroEntrada', validacionDespachos),
        listarTerceros: ruta('listarTerceros', validacionDespachos),
        listarPrefijosEspecialEmpresa: ruta('listarPrefijosEspecialEmpresa', validacionDespachos),
        registroEntrada: ruta('registroEntrada', validacionDespachos),
        modificarRegistroEntradaBodega: ruta('modificarRegistroEntradaBodega', validacionDespachos),
        listarCiudadesPais: ruta('listarCiudadesPais', validacionDespachos),
        listarRegistroSalida: ruta('listarRegistroSalida', validacionDespachos),
        consultarDocumentosPlanillaDespachoDetalle: ruta('consultarDocumentosPlanillaDespachoDetalle', validacionDespachos),
        registroSalidaBodega: ruta('registroSalidaBodega', validacionDespachos),
        listarEmpresas: ruta('listarEmpresas', validacionDespachos),
        listarDespachosAprobados: ruta('listarDespachosAprobados', validacionDespachos),
        consultarDocumentosUsuario: ruta('consultarDocumentosUsuario', validacionDespachos),
        validarExistenciaDocumento: ruta('validarExistenciaDocumento', validacionDespachos),
        uploadFile: ruta('uploadFile', validacionDespachos),
        listarImagenes: ruta('listarImagenes', validacionDespachos),
        registrarAprobacion: ruta('registrarAprobacion', validacionDespachos),
        listarCentrosUtilidadbodega: ruta('listarCentrosUtilidadbodega', validacionDespachos),
        listarClientesCiudad: ruta('listarClientesCiudad', validacionDespachos),
        documentosDespachosPorCliente: ruta('documentosDespachosPorCliente', validacionDespachos),
        documentosDespachosPorFarmacia: ruta('documentosDespachosPorFarmacia', validacionDespachos),
        eliminarImagen: ruta('eliminarImagen', validacionDespachos),
    },

    formulacionExterna: {
        actualizarFormulaTmp: ruta('actualizarFormulaTmp', formulacionExterna),
        asignarPendientesFarmaciaApoyo: ruta('asignarPendientesFarmaciaApoyo', formulacionExterna),
        buscarFormulas: ruta('buscarFormulas', formulacionExterna),
        buscarProductos: ruta('buscarProductos', formulacionExterna),
        buscarProductosPorPrincipioActivo: ruta('buscarProductosPorPrincipioActivo', formulacionExterna),
        cambiarCodigoPendiente: ruta('cambiarCodigoPendiente', formulacionExterna),
        consultaExisteFormula: ruta('consultaExisteFormula', formulacionExterna),
        consultaExisteFormulaTmp: ruta('consultaExisteFormulaTmp', formulacionExterna),
        consultarBarrios: ruta('consultarBarrios', formulacionExterna),
        listarMedicamentosBloqueados: ruta('listarMedicamentosBloqueados', formulacionExterna),
        eliminarDiagnosticoTmp: ruta('eliminarDiagnosticoTmp', formulacionExterna),
        eliminarDispensacionMedicamentoTmp: ruta('eliminarDispensacionMedicamentoTmp', formulacionExterna),
        eliminarMedicamentoTmp: ruta('eliminarMedicamentoTmp', formulacionExterna),
        esFormulaFarmaciaApoyo: ruta('esFormulaFarmaciaApoyo', formulacionExterna),
        esUsuarioFarmaciaApoyo: ruta('esUsuarioFarmaciaApoyo', formulacionExterna),
        generarEntregaPendientes: ruta('generarEntregaPendientes', formulacionExterna),
        generarEntrega: ruta('generarEntrega', formulacionExterna),
        buscarDispensacionesRealizadas: ruta('buscarDispensacionesRealizadas', formulacionExterna),
        guardarNuevaCantidadPendiente: ruta('guardarNuevaCantidadPendiente', formulacionExterna),
        imprimirMedicamentosDispensados: ruta('imprimirMedicamentosDispensados', formulacionExterna),
        imprimirTodoDispensado: ruta('imprimirTodoDispensado', formulacionExterna),
        imprimirPendientesDispensados: ruta('imprimirPendientesDispensados', formulacionExterna),
        imprimirMedicamentosPendientesPorDispensar: ruta('imprimirMedicamentosPendientesPorDispensar', formulacionExterna),
        imprimirMedicamentosPendientesDispensados: ruta('imprimirMedicamentosPendientesDispensados', formulacionExterna),
        inactivarPendiente: ruta('inactivarPendiente', formulacionExterna),
        insertarDiagnosticoTmp: ruta('insertarDiagnosticoTmp', formulacionExterna),
        insertarDispensacionMedicamentoTmp: ruta('insertarDispensacionMedicamentoTmp', formulacionExterna),
        insertarFormulaTmp: ruta('insertarFormulaTmp', formulacionExterna),
        insertarLlamadaPacientes: ruta('insertarLlamadaPacientes', formulacionExterna),
        insertarMedicamentoTmp: ruta('insertarMedicamentoTmp', formulacionExterna),
        listarFarmaciasApoyo: ruta('listarFarmaciasApoyo', formulacionExterna),
        listarLlamadasPacientes: ruta('listarLlamadasPacientes', formulacionExterna),
        listarMedicamentosPendientesPorDispensar: ruta('listarMedicamentosPendientesPorDispensar', formulacionExterna),
        listarTiposPlanes: ruta('listarTiposPlanes', formulacionExterna),
        marcarMedicamento: ruta('marcarMedicamento', formulacionExterna),
        obtenerAfiliado: ruta('obtenerAfiliado', formulacionExterna),
        obtenerDiagnosticosFormula: ruta('obtenerDiagnosticosFormula', formulacionExterna),
        obtenerDiagnosticosFormulaTmp: ruta('obtenerDiagnosticosFormulaTmp', formulacionExterna),
        obtenerDispensacionMedicamentosTmp: ruta('obtenerDispensacionMedicamentosTmp', formulacionExterna),
        obtenerFarmaciasSystemModulo: ruta('obtenerFarmaciasSystemModulo', formulacionExterna),
        obtenerFormulaExternaTmp: ruta('obtenerFormulaExternaTmp', formulacionExterna),
        eliminarFormulaExternaTmp: ruta('eliminarFormulaExternaTmp', formulacionExterna),
        eliminarDispensacionMedicamentoTmpPorFormula: ruta('eliminarDispensacionMedicamentoTmpPorFormula', formulacionExterna),
        obtenerFormulasHc: ruta('obtenerFormulasHc', formulacionExterna),
        obtenerLotesDeProducto: ruta('obtenerLotesDeProducto', formulacionExterna),
        obtenerMedicamentosTmp: ruta('obtenerMedicamentosTmp', formulacionExterna),
        obtenerMunicipios: ruta('obtenerMunicipios', formulacionExterna),
        obtenerProfesionales: ruta('obtenerProfesionales', formulacionExterna),
        obtenerRangos: ruta('obtenerRangos', formulacionExterna),
        sincronizarDispensacionAnterior: ruta('sincronizarDispensacionAnterior', formulacionExterna),
        updateAutorizacionPorMedicamento: ruta('updateAutorizacionPorMedicamento', formulacionExterna),
        validaTodoPendiente: ruta('validaTodoPendiente', formulacionExterna),
        verificarLoteEstaInsertado: ruta('verificarLoteEstaInsertado', formulacionExterna),
        obtenerPlanes: ruta('obtenerPlanes', formulacionExterna),
        obtenerPaciente: ruta('obtenerPaciente', formulacionExterna),
        obtenerGeneros: ruta('obtenerGeneros', formulacionExterna),
        obtenerZonasResidencia: ruta('obtenerZonasResidencia', formulacionExterna),
        obtenerEstratos: ruta('obtenerEstratos', formulacionExterna),
        obtenerEstadosCiviles: ruta('obtenerEstadosCiviles', formulacionExterna),
        crearProfesional: ruta('crearProfesional', formulacionExterna),
        obtenerTiposAfiliado: ruta('obtenerTiposAfiliado', formulacionExterna),
        obtenerBodegas: ruta('obtenerBodegas', formulacionExterna),
        obtenerDepartamentos: ruta('obtenerDepartamentos', formulacionExterna),
        listarMunicipiosPorDepartamento: ruta('listarMunicipiosPorDepartamento', formulacionExterna),
        insertarPaciente: ruta('insertarPaciente', formulacionExterna),
        actualizarPaciente: ruta('actualizarPaciente', formulacionExterna),
        obtenerSubplanes: ruta('obtenerSubplanes', formulacionExterna),
        obtenerTiposProfesionales: ruta('obtenerTiposProfesionales', formulacionExterna),
        obtenerEspecialidadesProfesional: ruta('obtenerEspecialidadesProfesional', formulacionExterna),
        obtenerPdfAutorizacion: ruta('obtenerPdfAutorizacion', formulacionExterna),
        consultarMedicamentoFormula: ruta('consultarMedicamentoFormula', formulacionExterna),
        uploadFile: ruta('uploadFile', formulacionExterna)
    },


    notasProveedores: {
        listarNotasProveedor: ruta('listarNotasProveedor', notasProveedores),
        crearNotaTemporal: ruta('crearNotaTemporal', notasProveedores),
        agregarDetalleTemporal: ruta('agregarDetalleTemporal', notasProveedores),
        eliminarProductoTemporal: ruta('eliminarProductoTemporal', notasProveedores),
        crearNota: ruta('crearNota', notasProveedores),
        verNotasFactura: ruta('verNotasFactura', notasProveedores),
        parametrosRetencion: ruta('parametrosRetencion', notasProveedores),
        imprimirNota: ruta('imprimirNota', notasProveedores),
    },
    sincronizacionDocumentos : {
        pruebas: ruta('pruebas', sincronizacionDocumentos),
        sincronizarDocumentos: ruta('sincronizarDocumentos', sincronizacionDocumentos),

    },
    firmaPaciente: {
        prueba: ruta('prueba', firmaPaciente),
        buscarFormula: ruta('buscarFormula', firmaPaciente),
        verNovedadesEntrega: ruta('verNovedadesEntrega', firmaPaciente),
        traerMunicipioFarmacia: ruta('traerMunicipioFarmacia', firmaPaciente),
        ingresarNovedadEntrega: ruta('ingresarNovedadEntrega', firmaPaciente),
        guardarFirma: ruta('guardarFirma', firmaPaciente),

    },


    temperaturas: {
        listarNeveras: ruta('listarNeveras', temperaturas),
        listarNeverasDashboard: ruta('listar-dashboard', temperaturas),
        registrarTemperatura: ruta('registro', temperaturas),
        // consultarHistorial: ruta('consultarHistorial', temperaturas),
        generarPdfTemperaturas: ruta('generarPdfTemperaturas', temperaturas),
        consultarAlertasPendientes: ruta(
            'consultarAlertasPendientes',
            temperaturas
        ),
        // configurarNevera: ruta('configurarNevera', temperaturas),
        // marcarAlertaEnviada: ruta('marcarAlertaEnviada', temperaturas),
    },

    pqrs: {
        listarCasos: ruta('listarCasos', pqrs),
        listarCliente: ruta('listarCliente', pqrs),
        listarProducto: ruta('listarProducto', pqrs),
        ListarProductosDoc: ruta('ListarProductosDoc', pqrs),
        listarNovedades: ruta('listarNovedades', pqrs),
        listarAreaEmpresa: ruta('listarAreaEmpresa', pqrs),
        listarPrioridad: ruta('listarPrioridad', pqrs),
        listarDocumentos: ruta('listarDocumentos', pqrs),
        validarDocumentos: ruta('validarDocumentos', pqrs),
        listarFarmacia:ruta('listarFarmacia', pqrs),
        listarPaciente: ruta('listarPaciente', pqrs),
        ListarCategoriaSc: ruta ('ListarCategoriaSc', pqrs),
        datosIniciales: ruta('datos-iniciales', pqrs), // Cambié a kebab-case
        crearCaso: ruta('crearCaso', pqrs),
        obtenerDetalleCaso: ruta('obtenerDetalleCaso', pqrs),
        crearCasoSc: ruta('crearCasoSc', pqrs),
        actualizarCaso: ruta('actualizarCaso', pqrs),
        subirArchivoPqrs: ruta('subirArchivoPqrs', pqrs),
        descargarArchivo: ruta('descargarArchivo', pqrs),
        generarPDF: ruta('generarPDF', pqrs),
    },
    
    openFilesExternals: {
        getUrlExternalFiles: ruta('getUrlExternalFiles', openFilesExternals),
        
    }


}

export default ApiRoutes;
