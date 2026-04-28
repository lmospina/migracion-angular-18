import { NgModule} from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RequestInterceptorService } from 'src/app/services/request-interceptor.service';


import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialogRef } from '@angular/material/dialog';
import { MatListModule } from '@angular/material/list';
import { MaterialModule } from './material/material.module';
import { FormsModule } from '@angular/forms';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { NgxMatTimepickerModule } from "ngx-mat-timepicker";
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi, withJsonpSupport } from '@angular/common/http';
import { MatRadioModule } from '@angular/material/radio';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatStepperModule } from '@angular/material/stepper';
import { ReactiveFormsModule } from '@angular/forms';
import { GalleryModule } from 'ng-gallery';
//import { NgxGalleryModule } from '@kolkov/ngx-gallery';
import { NgxChartsModule } from '@swimlane/ngx-charts';

// import { CsvModule } from '@ctrl/ngx-csv';

// Component Utilities

import { MainToolbarComponent } from './component_utilities/main-toolbar/main-toolbar.component';
import { SideBarMenuComponent } from './component_utilities/side-bar-menu/side-bar-menu.component';
import { GeneralLoaderComponent } from './component_utilities/general-loader/general-loader.component';
import { DftDatePickerComponent } from './component_utilities//dft-date-picker/dft-date-picker.component';
import { DftSelectComponent } from './component_utilities/dft-select/dft-select.component';
import { DftTituloModuloComponent } from './component_utilities/dft-titulo-modulo/dft-titulo-modulo.component';
import { DftDataTableNPXComponent } from './component_utilities/dft-data-table-npx/dft-data-table-npx.component';
import { EjemploNpxDataTableComponent } from './component_utilities/ejemplo-npx-data-table/ejemplo-npx-data-table.component';
import { RutaNoAutorizadaContenedor } from './component_utilities/ruta-no-autorizada-contenedor/ruta-no-autorizada-contenedor.component';
import { RutaNoAutorizadaDialog } from './component_utilities/ruta-no-autorizada-dialog/ruta-no-autorizada-dialog.component';
import { DftAlertMessageOneBtnComponent } from './component_utilities/dft-alert-message-one-btn/dft-alert-message-one-btn.component';
import { DftSelectSearchNgxComponent } from './component_utilities/dft-select-search-ngx/dft-select-search-ngx.component';
import { DftSelectSrchNgxComponent } from './component_utilities/dft-select-srch-ngx/dft-select-srch-ngx.component';
import { DftTimePickerComponent } from './component_utilities/dft-time-picker/dft-time-picker.component';
import { CambiarPasswordComponent } from './component_utilities/cambiar-password/cambiar-password.component';
import { ForceUppercaseDirective } from './component_utilities/upper-case/force-uppercase.directive'
import { AuthGuard } from './app-guard.service';

import { LoginComponent, dialogSesionActiva } from './component_modules/login/login.component';
import { SismedComponent } from './component_modules/reportes/sismed/sismed.component';
import { ListarRecepcionesComponent } from './component_modules/ordenescompra/listar-recepciones/listar-recepciones.component';
import { ListarActasComponent } from './component_modules/ordenescompra/listar-actas/listar-actas.component';
import { ListarPedidosFarmaciasComponent } from './component_modules/pedidos/listar-pedidos-farmacias/listar-pedidos-farmacias.component';
import { ListarLogsPedidoFarmaciaComponent } from './component_modules/pedidos/listar-pedidos-farmacias/listar-pedidos-farmacias.component';
import { ListarPedidosTemporalesFarmaciasComponent } from './component_modules/pedidos/listar-pedidos-temporales-farmacias/listar-pedidos-temporales-farmacias.component';
import { AuditarPedidosComponent } from './component_modules/pedidos/auditar-pedidos/auditar-pedidos.component';
import { GestionarPlanillasFarmaciasComponent } from './component_modules/planillasdespacho/gestionar-planillas-farmacias/gestionar-planillas-farmacias.component';
import { AdministracionModulosComponent } from './component_modules/parametrizacion/administracion-modulos/administracion-modulos.component';
import { ListarRolesComponent } from './component_modules/parametrizacion/listar-roles/listar-roles.component';
import { ListarUsuariosComponent } from './component_modules/parametrizacion/listar-usuarios/listar-usuarios.component';
import { GestionarPlanillasComponent } from './component_modules/planillasdespacho/gestionar-planillas/gestionar-planillas.component';
import { GenerarPlantilla } from './component_modules/planillasdespacho/gestionar-planillas/generarPlantilla/generar-plantilla.component';
import { modificarRemision } from './component_modules/planillasdespacho/gestionar-planillas/modificarRemision/modificar-remision.component';
import { BuscarRemisiones, seleccionDocumentosLios } from './component_modules/planillasdespacho/gestionar-planillas/buscarRemisiones/buscar-remisiones.component';
import { OperariosBodegaComponent } from './component_modules/parametrizacion/operarios-bodega/operarios-bodega.component';
import { ConsultarExistenciasComponent } from './component_modules/kardex/consultar-existencias/consultar-existencias.component';
import { SeparacionPedidosComponent } from './component_modules/pedidos/separacion-pedidos/separacion-pedidos.component';
import { ListarOrdenesComponent, mensajeEstadoOc, ventanaLogOrdenCompra } from './component_modules/ordenescompra/listar-ordenes/listar-ordenes.component';
import { DrAriasComponent } from './component_modules/reportes/dr-arias/dr-arias.component';
import { ListarProductosComponent } from './component_modules/kardex/listar-productos/listar-productos.component';
import { movimientos, seleccionEmpresaCuBg, movimientosLogs } from './component_modules/kardex/listar-productos/movimientos/movimientos.component';
import { verMovimientosAdministrador, verMovimientosProductos, verPendientesFarmacias, verPendientesClientes, verPendientesOc } from './component_modules/kardex/listar-productos/movimientos/ver-movimientos/ver-movimientos-administrador.component';
import { modificarLotes } from './component_modules/kardex/listar-productos/movimientos/modificar-lotes/modificar-lotes.component';
import { DispensacionHcComponent } from './component_modules/dispensacionHc/dispensacion-hc/dispensacion-hc.component';
import { AutorizacionesProductosComponent } from './component_modules/autorizaciones/autorizaciones-productos/autorizaciones-productos.component';
import { AsignarPedidosComponent } from './component_modules/pedidos/asignar-pedidos/asignar-pedidos.component';
import { HomologacionProductosComponent } from './component_modules/kardex/homologacion-productos/homologacion-productos.component';
import { productosTorre } from './component_modules/kardex/parametrizacion-productos/productos-torre.component';
import { modificarProductoTorre } from './component_modules/kardex/parametrizacion-productos/modificar-producto/modificar-producto.component';
import { crearProductoUbicacion } from './component_modules/kardex/parametrizacion-productos/crear-producto-ubicacion/crear-producto-ubicacion.component';
import { crearProductoDuplicado } from './component_modules/kardex/parametrizacion-productos/crear-producto-duplicado/crear-producto-duplicado.component';
import { RotacionesComponent } from './component_modules/reportes/rotaciones/rotaciones.component';
import { TutorialesComponent } from './component_modules/tutoriales/tutoriales/tutoriales.component';
import { DocumentosBodegasComponent } from './component_modules/documentosbodegas/documentos-bodegas/documentos-bodegas.component';
import { DespachoComponent } from './component_modules/FacturacionDespachos/despacho/despacho.component';
import { FacturacionProveedoresComponent } from './component_modules/FacturacionDespachos/facturacion-proveedores/facturacion-proveedores.component';
import { ListarPedidosClientesComponent } from './component_modules/pedidos/listar-pedidos-clientes/listar-pedidos-clientes.component';
import { ListarFacturasPedidoComponent } from './component_modules/pedidos/listar-pedidos-clientes/listar-pedidos-clientes.component';
import { ListarLogsPedidoComponent } from './component_modules/pedidos/listar-pedidos-clientes/listar-pedidos-clientes.component';
import { ParametrizacionProductosClientesComponent } from './component_modules/ParametrizacionProductosClientes/parametrizacion-productos-clientes/parametrizacion-productos-clientes.component';
import { ListarAutorizacionesComponent, autorizaciones } from './component_modules/ordenescompra/listar-autorizaciones/listar-autorizaciones.component';
import { CajaGeneralComponent } from './component_modules/FacturacionDespachos/caja-general/caja-general.component';
import { LogsComponent } from './component_modules/sistema/logs/logs.component';
import { SistemaComponent } from './component_modules/sistema/sistema/sistema.component';
import { MovilComponent } from './component_modules/sistema/movil/movil.component';
import { FormulacionExternaComponent } from './component_modules/formulacionExterna/formulacion-externa/formulacion-externa.component';
import { SubirDocumentosComponent } from './component_modules/formulacionExterna/nueva-formula-externa/subir-documentos/subir-documentos.component'
import { SincronizarDispensacionExternaComponent } from './component_modules/formulacionExterna/sinzronizar-dispensacion/sincronizar-dispensacion.component';
import { FormulasTemporalesExternaComponent } from './component_modules/formulacionExterna/formulas-temporales/formulas-temporales.component';
import { NotasProveedoresComponent } from './component_modules/NotasProveedores/notas-proveedores/notas-proveedores.component';
import { CrearNotasProveedoresComponent } from './component_modules/NotasProveedores/notas-proveedores/crear-notas-proveedores/crear-notas-proveedores.component';
import { VerNotasProveedoresComponent } from './component_modules/NotasProveedores/notas-proveedores/ver-notas-proveedores/ver-notas-proveedores.component';
import { NotasComponent } from './component_modules/FacturacionDespachos/notas/notas.component';
import { GestionRotacionesComponent } from './component_modules/gestionRotaciones/gestion-rotaciones/gestion-rotaciones.component';
import { SincronizacionDocumentosComponent } from './component_modules/sincronizacion/sincronizacion-documentos/sincronizacion-documentos.component';
import { AsignacionCuentasComponent } from './component_modules/sincronizacion/asignacion-cuentas/asignacion-cuentas.component';
import { ValidacionEgresosComponent, AprobacionDespachoComponent, galleryImageComponent } from './component_modules/validaciondespachos/validacion-egresos/validacion-egresos.component';
import { EntradaComponent } from './component_modules/validaciondespachos/entrada-salida/entrada/entrada.component';
import { SalidaComponent } from './component_modules/validaciondespachos/entrada-salida/salida/salida.component';
import { EntradaSalidaAdministradorComponent } from './component_modules/validaciondespachos/entrada-salida/entrada-salida-administrador.component';
import { AuditoriaContratosComponent } from './component_modules/auditorias/auditoria-contratos/auditoria-contratos.component';
import { AuditoriaLotesComponent, auditoriaLotesLogs } from './component_modules/auditorias/auditoria-lotes/auditoria-lotes.component';
import { GestionarMensajesComponent } from './component_modules/mensajeria/gestionar-mensajes/gestionar-mensajes.component';
import { ChatDusoftComponent } from './component_modules/chat/chat-dusoft/chat-dusoft.component';
import { EquiposIpComponent } from './component_modules/DireccionIp/equipos-ip/equipos-ip.component';
import { EquiposComponent } from './component_modules/GestionEquipos/equipos/equipos.component';
import { FacturasComponent } from './component_modules/GestionFacturas/facturas/facturas.component';
import { CalificacionesComponent } from './component_modules/GestionTalentoHumano/calificaciones/calificaciones.component';
import { RegistroTComponent } from './component_modules/GestionTalentoHumano/registro-t/registro-t.component';
import { CrearColaboradorComponent } from './component_modules/GestionTalentoHumano/crear-colaborador/crear-colaborador.component';
import { CrearPreguntaComponent } from './component_modules/GestionTalentoHumano/crear-pregunta/crear-pregunta.component';
import { BalanceCalificacionesComponent } from './component_modules/GestionTalentoHumano/balance-calificaciones/balance-calificaciones.component';
import { CargosComponent } from './component_modules/GestionTalentoHumano/cargos/cargos.component';
import { PqrsComponent } from './component_modules/pqrs/pqrs/pqrs.component';
import { CrearCasosComponent } from './component_modules/pqrs/crearCasos/crearCasos.component';
import { ActualizarCasoComponent } from './component_modules/pqrs/actualizarCaso/actualizarCaso.component';
import { RegistroEstadoSaludComponent } from './component_modules/GestionTalentoHumano/registro-estado-salud/registro-estado-salud.component';
import { FormActaTecnicaRecepcionProductosComponent } from './component_modules/ordenescompra/listar-actas/form-acta-tecnica-recepcion-productos/form-acta-tecnica-recepcion-productos.component';
import { ModificarContratosComponent } from './component_modules/ParametrizacionProductosClientes/modificar-contrato/modificar-contrato.component';
import { FormCrearRegistroRecepcionComponent } from './component_modules/ordenescompra/listar-recepciones/form-crear-registro-recepcion/form-crear-registro-recepcion.component';
import { FormVerificarRegistroRecepcionComponent } from './component_modules/ordenescompra/listar-recepciones/form-verificar-registro-recepcion/form-verificar-registro-recepcion.component';
import { FormCrearOrdenCompraComponent, eliminarProducto, novedadesProductos, mensajeAlerta } from './component_modules/ordenescompra/listar-ordenes/form-crear-orden-compra/form-crear-orden-compra.component';
import { MoleculasComponent } from './component_modules/codificacionProductos/moleculas/moleculas.component';
import { FormCargaOrdenCompra } from './component_modules/ordenescompra/listar-ordenes/form-cargar-orden-compra/form-cargar-orden-compra.component';
import { FormCorreoEnvio } from './component_modules/ordenescompra/listar-ordenes/form-correo-envio/form-correo-envio.component';
import { FormDetalleProducto } from './component_modules/ordenescompra/listar-ordenes/form-crear-orden-compra/form-detalle-producto/form-detalle-producto.component';
import { DialogConfirmComponent } from './component_modules/ordenescompra/listar-ordenes/form-cargar-orden-compra/dialog-confirm/dialog-confirm.component';
import { DialogConfirmaCuotaComponent } from './component_modules/formulacionExterna/formulacion-externa-pendientes/dialog-confirm/dialog-confirm.component';
import { FileDragNDropDirective } from './component_modules/ordenescompra/listar-ordenes/form-cargar-orden-compra/file-drag-n-drop.directive';
import { AdministracionPedidosComponent } from './component_modules/pedidos/administracion-pedidos/administracion-pedidos.component';
import { DftSelectDataComponent } from './component_utilities/dft-select-data/dft-select-data.component';
import {MatSnackBarModule} from '@angular/material/snack-bar';
import { ListarCotizacionesClientesComponent } from './component_modules/pedidos/listar-cotizaciones-clientes/listar-cotizaciones-clientes.component';
import { GestionarPedidosClientesComponent } from './component_modules/pedidos/gestionar-pedidos-clientes/gestionar-pedidos-clientes.component';
import { ListarProductosClientesComponent } from './component_modules/pedidos/gestionar-pedidos-clientes/listar-productos-clientes/listar-productos-clientes.component';
import { BusquedaAvanzadaClientes } from './component_modules/pedidos/gestionar-pedidos-clientes/listar-productos-clientes/listar-productos-clientes.component';
import { ConfirmAgregarProductoCLiente } from './component_modules/pedidos/gestionar-pedidos-clientes/listar-productos-clientes/listar-productos-clientes.component';
import { ConfirmModificarProductoCLiente } from './component_modules/pedidos/gestionar-pedidos-clientes/gestionar-pedidos-clientes.component';
import { ConfirmEliminarProductoCLiente } from './component_modules/pedidos/gestionar-pedidos-clientes/gestionar-pedidos-clientes.component';
import { ListaDocumentosBodegasComponent } from './component_modules/documentosbodegas/documentos-bodegas/lista-documentos-bodegas/lista-documentos-bodegas.component';
import { E007Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/e007/e007.component';
import { E003Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/e003/e003.component';
import { I003Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/i003/i003.component';
import { I002Component, crearDocumentoFacturar } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/i002/i002.component';
import { listaProductosIngresados, addNuevoLote } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/i002/lista-productos-ingresados/lista-productos-ingresados.component';
import { listaProductosXAutorizar } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/i002/lista-productos-x-autorizar/lista-productos-x-autorizar.component';
import { listaBuscarProductos } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/i002/lista-buscar-productos/lista-buscar-productos.component';
import { ErroresArchivoPlanoClientes } from './component_modules/pedidos/gestionar-pedidos-clientes/gestionar-pedidos-clientes.component';
import { ListarCodificacionProductosComponent } from './component_modules/ordenescompra/listar-codificacion-productos/listar-codificacion-productos.component'
import { ListarProductosCPComponent, factorConversion, LogsCP } from './component_modules/ordenescompra/listar-codificacion-productos/productos/listar-productos.component'
import { FormProductos } from  './component_modules/ordenescompra/listar-codificacion-productos/productos/form-productos/form-productos.component'
import { FormCreacion,crearGrupo,crearClase,crearSubclaseMolecula,crearSubclaseInsumo,opcionesClase,opcionesSubclaseMol,opcionesSubclaseIns,opcionesGrupo } from  './component_modules/ordenescompra/listar-codificacion-productos/productos/form-creacion/form-creacion.component'
import { DialogUploadExcelComponent } from './component_utilities/dialog-excel-upload/dialog-upload-excel/dialog-upload-excel.component'
import { DialogUploadExcelNewComponent } from './component_utilities/dialog-excel-upload-new/dialog-upload-excel-new/dialog-upload-excel-new.component'
import { AdministracionPedidosFarmaciasComponent } from './component_modules/pedidos/administracion-pedidos-farmacias/administracion-pedidos-farmacias.component';
import { GestionarPedidosFarmaciasComponent } from './component_modules/pedidos/gestionar-pedidos-farmacias/gestionar-pedidos-farmacias.component';
import { ErroresArchivoPlanoFarmacias } from './component_modules/pedidos/gestionar-pedidos-farmacias/gestionar-pedidos-farmacias.component';
import { ListarProductosFarmaciaComponent } from './component_modules/pedidos/gestionar-pedidos-farmacias/listar-productos-farmacia/listar-productos-farmacia.component'
import { ListarProductosDocumentosComponent } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/listar-productos-documentos/listar-productos-documentos.component';
import { ListarSeleccionarLoteDocumentosComponent } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/listar-seleccionar-lote-documentos/listar-seleccionar-lote-documentos.component';
import { DialogConfirmacionComponent } from './component_utilities/dialog-confirmar/dialog-confirmacion/dialog-confirmacion.component';
import { DialogConfirmarComponent } from './component_utilities/dialog-confirmar/dialog-confirmar.component';
import { DialogExcelUploadComponent } from './component_utilities/dialog-excel-upload/dialog-excel-upload.component';
import { DialogExcelUploadNewComponent } from './component_utilities/dialog-excel-upload-new/dialog-excel-upload-new.component';
import { TemporalesDocumentosBodegasComponent } from './component_modules/documentosbodegas/documentos-bodegas/temporales-documentos-bodegas/temporales-documentos-bodegas.component';
import { DialogUploadXmlComponent } from './component_utilities/dialog-xml-upload/dialog-upload-xml/dialog-upload-xml.component'
import { DialogXmlUploadComponent } from './component_utilities/dialog-xml-upload/dialog-xml-upload.component';
import { DocumentosBodegaGeneradosComponent } from './component_modules/documentosbodegas/documentos-bodegas/documentos-bodega-generados/documentos-bodega-generados.component';
import { DispensarFormulaComponent } from './component_modules/dispensacionHc/dispensar-formula/dispensar-formula.component';
import { AsignarPedidosClientesComponent } from './component_modules/pedidos/asignar-pedidos/asignar-pedidos-clientes/asignar-pedidos-clientes.component';
import { AsignarPedidoComponent } from './component_modules/pedidos/asignar-pedidos/asignar-pedidos-clientes/asignar-pedido/asignar-pedido.component';
import { AsignarPedidosFarmaciasComponent } from './component_modules/pedidos/asignar-pedidos/asignar-pedidos-farmacias/asignar-pedidos-farmacias.component';
import { DispensarFormulaDetalleComponent } from './component_modules/dispensacionHc/dispensar-formula-detalle/dispensar-formula-detalle.component';
import { IndicadorPedidosComponent } from './component_modules/pedidos/asignar-pedidos/indicador-pedidos/indicador-pedidos.component';
import { SeparacionPedidosClientesComponent } from './component_modules/pedidos/separacion-pedidos/separacion-pedidos-clientes/separacion-pedidos-clientes.component';
import { SeparacionPedidosFarmaciasComponent } from './component_modules/pedidos/separacion-pedidos/separacion-pedidos-farmacias/separacion-pedidos-farmacias.component';
import { SepararPedidosComponent } from './component_modules/pedidos/separacion-pedidos/separar-pedidos/separar-pedidos.component';
import { SelcccionarLoteComponent } from './component_modules/pedidos/separacion-pedidos/separar-pedidos/selcccionar-lote/selcccionar-lote.component';
import { FinalizarSeparacionComponent } from './component_modules/pedidos/separacion-pedidos/separar-pedidos/finalizar-separacion/finalizar-separacion.component';
import { JustificarPendienteComponent } from './component_modules/pedidos/separacion-pedidos/separar-pedidos/justificar-pendiente/justificar-pendiente.component';
import { RotulosComponent } from './component_modules/pedidos/rotulos/rotulos.component';
import { GenerarRotuloComponent } from './component_modules/pedidos/rotulos/generar-rotulo/generar-rotulo.component';
import { LotesMedicamentosFormuladosComponent } from './component_modules/dispensacionHc/lotes-medicamentos-formulados/lotes-medicamentos-formulados.component';
import { DispensarAutorizaDispensacionComponent } from './component_modules/dispensacionHc/dispensar-autoriza-dispensacion/dispensar-autoriza-dispensacion.component';
import { DispensacionRealizarEntregaComponent } from './component_modules/dispensacionHc/dispensacion-realizar-entrega/dispensacion-realizar-entrega.component';
import { AuditarPedidosClientesComponent } from './component_modules/pedidos/auditar-pedidos/auditar-pedidos-clientes/auditar-pedidos-clientes.component';
import { AuditoriaPedidoComponent } from './component_modules/pedidos/auditar-pedidos/auditoria-pedido/auditoria-pedido.component';
import { AuditarPedidosFarmaciasComponent } from './component_modules/pedidos/auditar-pedidos/auditar-pedidos-farmacias/auditar-pedidos-farmacias.component';
import { SeleccionLotesComponent } from './component_modules/pedidos/auditar-pedidos/auditoria-pedido/seleccion-lotes/seleccion-lotes.component';
import { JustificacionDispensacionComponent } from './component_modules/dispensacionHc/justificacion-dispensacion/justificacion-dispensacion.component';
import { DispensacionMovimientoFormulasPacienteComponent } from './component_modules/dispensacionHc/dispensacion-movimiento-formulas-paciente/dispensacion-movimiento-formulas-paciente.component';
import { ObservacioncancelDomicilioComponent } from './component_modules/dispensacionHc/observacioncancel-domicilio/observacioncancel-domicilio.component';
import { DialogFileUploadComponent } from './component_utilities/dialog-file-upload/dialog-file-upload.component';
import { DialogUploadFileComponent } from './component_utilities/dialog-file-upload/dialog-upload-file/dialog-upload-file.component'
import { ListarDespachosComponent } from './component_modules/pedidos/auditar-pedidos/listar-despachos/listar-despachos.component';
import { AutorizacionesPedidosGeneralComponent } from './component_modules/autorizaciones/autorizaciones-pedidos-general/autorizaciones-pedidos-general.component';
import { AutorizacionPedidoComponent } from './component_modules/autorizaciones/autorizacion-pedido/autorizacion-pedido.component';
import { AutorizacionesAjusteComponent } from './component_modules/autorizaciones/autorizaciones-ajuste/autorizaciones-ajuste.component';
import { FacturacionDespachosComponent } from './component_modules/FacturacionDespachos/despacho/facturacion-despachos/facturacion-despachos.component';
import { FacturarDespachosComponent } from './component_modules/FacturacionDespachos/despacho/facturar-despachos/facturar-despachos.component';
import { FacturasGeneradasComponent } from './component_modules/FacturacionDespachos/despacho/facturas-generadas/facturas-generadas.component';
import { FacturacionCosmitetComponent } from './component_modules/FacturacionDespachos/despacho/facturacion-cosmitet/facturacion-cosmitet.component';
import { FormulacionExternaPendientesComponent } from './component_modules/formulacionExterna/formulacion-externa-pendientes/formulacion-externa-pendientes.component';
import { FormulaExternaComponent } from './component_modules/formulacionExterna/formulaExterna.component';
import { LotesMedicamentosFormuladosExternaComponent } from './component_modules/formulacionExterna/lotes-medicamentos-formulados-externa/lotes-medicamentos-formulados-externa.component';
import { DetalleDispensacionComponent } from './component_modules/formulacionExterna/detalle-dispensacion/detalle-dispensacion.component'
import { DispensarAutorizaDispensacionExternaComponent } from './component_modules/formulacionExterna/dispensar-autoriza-dispensacion-externa/dispensar-autoriza-dispensacion-externa.component';
import { CambiarMedicamentoComponent } from './component_modules/formulacionExterna/cambiar-medicamento/cambiar-medicamento.component';
import { NuevoPacienteComponent } from './component_modules/formulacionExterna/nuevo-paciente/nuevo-paciente.component';
import { NuevoProfesionalComponent } from './component_modules/formulacionExterna/nuevoProfesional/nuevo-profesional.component';
import { DispensacionRealizarEntregaExternaComponent } from './component_modules/formulacionExterna/dispensacion-realizar-entrega-externa/dispensacion-realizar-entrega-externa.component';
import { CambioCantidadPendienteComponent } from './component_modules/formulacionExterna/cambio-cantidad-pendiente/cambio-cantidad-pendiente.component';
import { RegistroLlamadasComponent } from './component_modules/formulacionExterna/registro-llamadas/registro-llamadas.component';
import { NuevaFormulaExternaComponent } from './component_modules/formulacionExterna/nueva-formula-externa/nueva-formula-externa.component';
import { FacturasProcesoComponent } from './component_modules/FacturacionDespachos/despacho/facturas-proceso/facturas-proceso.component';
import { FacturacionClinicasComponent } from './component_modules/FacturacionDespachos/despacho/facturacion-clinicas/facturacion-clinicas.component';
import { I007Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/i007/i007.component';
import { DepachoMultiple } from './component_modules/validaciondespachos/validacion-egresos/multiple-despacho/multiple-despacho.component';
import { DialogDatatableComponent } from './component_utilities/dialog-datatable/dialog-datatable.component';
import { FacturacionConsumoComponent } from './component_modules/FacturacionDespachos/despacho/facturacion-consumo/facturacion-consumo.component';
import { FacturarConsumoComponent } from './component_modules/FacturacionDespachos/despacho/facturar-consumo/facturar-consumo.component';
import { E009Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/e009/e009.component';
import { I012Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/i012/i012.component';
import { DialogFacturaComponent } from './component_modules/FacturacionDespachos/despacho/dialog-factura/dialog-factura.component';
import { FirmaFacturasComponent } from './component_modules/FacturacionDespachos/despacho/firma-facturas/firma-facturas.component';
import { I014Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/i014/i014.component';
import { DialogPedidosFacturaComponent } from './component_modules/FacturacionDespachos/despacho/dialog-pedidos-factura/dialog-pedidos-factura.component';
import { ABC1Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/abc1/abc1.component';
import { DocumentosGeneradosAbc1Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/abc1/documentos-generados-abc1/documentos-generados-abc1.component';
import { AjustarPrecioAbc1Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/abc1/ajustar-precio-abc1/ajustar-precio-abc1.component';
import { ModificarEntregadoABCASCComponent } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/modificar-entregado-abc-asc/modificar-entregado-abc-asc.component';
import { ASC1Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/asc1/asc1.component';
import { DocumentosGeneradosAsc1Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/asc1/documentos-generados-asc1/documentos-generados-asc1.component';
import { AjustarPrecioAsc1Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/asc1/ajustar-precio-asc1/ajustar-precio-asc1.component';
import { I008Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/i008/i008.component';
import { I011Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/i011/i011.component';
import { AddItemsLotes } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/i011/add-items-lotes/add-items-lotes.component';
import { E017Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/e017/e017.component';
import { RecepcionesParcialesFactProveedoresComponent } from './component_modules/FacturacionDespachos/facturacion-proveedores/recepciones-parciales-fact-proveedores/recepciones-parciales-fact-proveedores.component';
import { DetalleRecepcionComponent } from './component_modules/FacturacionDespachos/facturacion-proveedores/detalle-recepcion/detalle-recepcion.component';
import { FacturarRecepcionesParcialesComponent } from './component_modules/FacturacionDespachos/facturacion-proveedores/facturar-recepciones-parciales/facturar-recepciones-parciales.component';
import { FacturasGeneradasFactProveedoresComponent } from './component_modules/FacturacionDespachos/facturacion-proveedores/facturas-generadas-fact-proveedores/facturas-generadas-fact-proveedores.component';
import { T001Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/t001/t001.component';
import { listarProductosT001 } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/t001/listar-productos/listar-productos.component';
import { TrazabilidadPendientesComponent } from './component_modules/pendientes/trazabilidad-pendientes/trazabilidad-pendientes.component';
import { PedidoBodega } from './component_modules/pendientes/trazabilidad-pendientes/tramite-pendientes/pedidoBodega/pedido-bodega.component'
import { IngresarTraslado } from './component_modules/pendientes/trazabilidad-pendientes/tramite-pendientes/traslado/ingresar-traslado.component'
import { Compras } from './component_modules/pendientes/trazabilidad-pendientes/tramite-pendientes/compras/compras.component'
import { EnFarmacia } from './component_modules/pendientes/trazabilidad-pendientes/tramite-pendientes/enFarmacia/en-farmacia.component'
import { Agotado } from './component_modules/pendientes/trazabilidad-pendientes/agotado/agotado.component'
import { TramitePendientesComponent } from './component_modules/pendientes/trazabilidad-pendientes/tramite-pendientes/tramite-pendientes.component'
import { PendientesComponent } from './component_modules/pendientes/pendientes.component'
import { DatosPendientesComponent } from './component_modules/pendientes/datos-pendientes/datos-pendientes.component'
import { NovedadesEntrega } from './component_modules/pendientes/trazabilidad-pendientes/novedades-entrega/novedades-entrega.component'
import { CreacionContratoClientesComponent } from './component_modules/ParametrizacionProductosClientes/creacion-contrato-clientes/creacion-contrato-clientes.component';
import { DetallesDocumentoComponent } from './component_modules/autorizaciones/autorizaciones-ajuste/detallesDocumento/detalles-documento.component';
import { ConvertirJsonComponent } from './component_modules/reportes/convertir-json/convertir-json.component';
import { ListarDiagnosticosComponent } from './component_modules/formulacionExterna/nueva-formula-externa/diagnostico/listarDiagnosticos.component';
import { AñadirMedicamentosComponent } from './component_modules/formulacionExterna/nueva-formula-externa/medicamentos/añadirMedicamentos.component';
import { CronogramaDespachoComponent } from './component_modules/planillasdespacho/gestionar-planillas/cronograma-despacho/cronograma-despacho.component';
import { DftButtonToggleGroupComponent } from './component_utilities/dft-button-toggle-group/dft-button-toggle-group.component';
import { DialogFacturacionGrupalComponent } from './component_modules/FacturacionDespachos/despacho/dialog-facturacion-grupal/dialog-facturacion-grupal.component';
import { VentanaDispensacionComponent } from './component_modules/dispensacionHc/ventana-dispensacion/ventana-dispensacion.component';
import { FirmaPacienteComponent } from './component_modules/firmaPaciente/firma-paciente/firma-paciente.component';
import { NovedadesComponent } from './component_modules/firmaPaciente/novedades/novedades.component';
import { I015Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/i015/i015.component';
import { RegistrarTemperaturaComponent } from './component_modules/temperaturas/registrar-temperatura/registrar-temperatura.component';
import { ModalRegistrarTemperaturaComponent } from './component_modules/temperaturas/modal-registrar-temperatura/modal-registrar-temperatura.component';
import { I013Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/i013/i013.component';
import { ProductoDisponibilidadComponent } from './component_modules/pedidos/gestionar-pedidos-clientes/producto-disponibilidad/producto-disponibilidad.component';

@NgModule({ declarations: [
        AppComponent,
        MainToolbarComponent,
        SideBarMenuComponent,
        GeneralLoaderComponent,
        DftDatePickerComponent,
        DftSelectComponent,
        DftTituloModuloComponent,
        DftDataTableNPXComponent,
        EjemploNpxDataTableComponent,
        RutaNoAutorizadaContenedor,
        RutaNoAutorizadaDialog,
        DftAlertMessageOneBtnComponent,
        CambiarPasswordComponent,
        DftSelectSearchNgxComponent,
        DftSelectSrchNgxComponent,
        DftTimePickerComponent,
        LoginComponent,
        dialogSesionActiva,
        SismedComponent,
        ListarRecepcionesComponent,
        ListarActasComponent,
        ListarPedidosFarmaciasComponent,
        ListarPedidosTemporalesFarmaciasComponent,
        AuditarPedidosComponent,
        GestionarPlanillasFarmaciasComponent,
        AdministracionModulosComponent,
        ListarRolesComponent,
        ListarUsuariosComponent,
        GestionarPlanillasComponent,
        GenerarPlantilla,
        modificarRemision,
        BuscarRemisiones, seleccionDocumentosLios,
        OperariosBodegaComponent,
        ConsultarExistenciasComponent,
        SeparacionPedidosComponent,
        ListarOrdenesComponent,
        TrazabilidadPendientesComponent,
        mensajeEstadoOc,
        PqrsComponent,
        CrearCasosComponent,
        ActualizarCasoComponent,
        ventanaLogOrdenCompra,
        DrAriasComponent,
        ListarProductosComponent,
        movimientos, seleccionEmpresaCuBg, movimientosLogs,
        verMovimientosAdministrador, verMovimientosProductos, verPendientesFarmacias, verPendientesClientes, verPendientesOc,
        modificarLotes,
        DispensacionHcComponent,
        AutorizacionesProductosComponent,
        AsignarPedidosComponent,
        HomologacionProductosComponent,
        productosTorre,
        modificarProductoTorre,
        crearProductoUbicacion,
        crearProductoDuplicado,
        RotacionesComponent,
        TutorialesComponent,
        DocumentosBodegasComponent,
        DespachoComponent,
        FacturacionProveedoresComponent,
        ListarPedidosClientesComponent,
        ParametrizacionProductosClientesComponent,
        ListarAutorizacionesComponent, autorizaciones,
        CajaGeneralComponent,
        LogsComponent,
        SistemaComponent,
        MovilComponent,
        FormulacionExternaComponent,
        SincronizarDispensacionExternaComponent,
        FormulasTemporalesExternaComponent,
        FormulaExternaComponent,
        SubirDocumentosComponent,
        SincronizacionDocumentosComponent,
        NotasProveedoresComponent,
        CrearNotasProveedoresComponent,
        VerNotasProveedoresComponent,
        NotasComponent,
        GestionRotacionesComponent,
        AsignacionCuentasComponent,
        ValidacionEgresosComponent, AprobacionDespachoComponent, galleryImageComponent,
        EntradaComponent,
        SalidaComponent,
        EntradaSalidaAdministradorComponent,
        ParametrizacionProductosClientesComponent,
        AuditoriaContratosComponent,
        AuditoriaLotesComponent, auditoriaLotesLogs,
        GestionarMensajesComponent,
        ChatDusoftComponent,
        EquiposIpComponent,
        EquiposComponent,
        FacturasComponent,
        CalificacionesComponent,
        RegistroTComponent,
        CrearColaboradorComponent,
        CrearPreguntaComponent,
        BalanceCalificacionesComponent,
        CargosComponent,
        RegistroEstadoSaludComponent,
        FormActaTecnicaRecepcionProductosComponent,
        ModificarContratosComponent,
        FormCrearRegistroRecepcionComponent,
        FormVerificarRegistroRecepcionComponent,
        FormCrearOrdenCompraComponent, eliminarProducto, novedadesProductos, mensajeAlerta,
        MoleculasComponent,
        FormCargaOrdenCompra,
        FormCorreoEnvio,
        FormDetalleProducto,
        DialogConfirmComponent,
        DialogConfirmaCuotaComponent,
        FileDragNDropDirective,
        AdministracionPedidosComponent,
        DftSelectDataComponent,
        ListarCotizacionesClientesComponent,
        GestionarPedidosClientesComponent,
        ListarProductosClientesComponent,
        BusquedaAvanzadaClientes,
        ConfirmAgregarProductoCLiente,
        ConfirmModificarProductoCLiente,
        ConfirmEliminarProductoCLiente,
        ListaDocumentosBodegasComponent,
        E007Component,
        E003Component,
        I003Component,
        I002Component, crearDocumentoFacturar,
        listaProductosIngresados, addNuevoLote,
        listaProductosXAutorizar,
        listaBuscarProductos,
        ListarFacturasPedidoComponent,
        ListarCodificacionProductosComponent,
        ListarProductosCPComponent, factorConversion, LogsCP,
        FormProductos,
        FormCreacion, crearGrupo, crearClase, crearSubclaseMolecula, crearSubclaseInsumo, opcionesClase, opcionesSubclaseMol, opcionesSubclaseIns, opcionesGrupo,
        ListarProductosCPComponent,
        ListarLogsPedidoComponent,
        factorConversion,
        DialogUploadExcelComponent,
        DialogUploadExcelNewComponent,
        ErroresArchivoPlanoClientes,
        AdministracionPedidosFarmaciasComponent,
        GestionarPedidosFarmaciasComponent,
        ListarProductosFarmaciaComponent,
        ListarProductosDocumentosComponent,
        ListarSeleccionarLoteDocumentosComponent,
        DialogConfirmacionComponent,
        DialogConfirmarComponent,
        DialogExcelUploadComponent,
        DialogExcelUploadNewComponent,
        ErroresArchivoPlanoFarmacias,
        TemporalesDocumentosBodegasComponent,
        ListarLogsPedidoFarmaciaComponent,
        DialogUploadXmlComponent,
        DialogXmlUploadComponent,
        DocumentosBodegaGeneradosComponent,
        DispensarFormulaComponent,
        AsignarPedidosClientesComponent,
        AsignarPedidoComponent,
        AsignarPedidosFarmaciasComponent,
        DispensarFormulaDetalleComponent,
        IndicadorPedidosComponent,
        SeparacionPedidosClientesComponent,
        SeparacionPedidosFarmaciasComponent,
        SepararPedidosComponent,
        SelcccionarLoteComponent,
        FinalizarSeparacionComponent,
        JustificarPendienteComponent,
        RotulosComponent,
        GenerarRotuloComponent,
        LotesMedicamentosFormuladosComponent,
        DispensarAutorizaDispensacionComponent,
        DispensacionRealizarEntregaComponent,
        AuditarPedidosClientesComponent,
        AuditoriaPedidoComponent,
        AuditarPedidosFarmaciasComponent,
        SeleccionLotesComponent,
        JustificacionDispensacionComponent,
        DispensacionMovimientoFormulasPacienteComponent,
        ObservacioncancelDomicilioComponent,
        DialogFileUploadComponent,
        DialogUploadFileComponent,
        ListarDespachosComponent,
        AutorizacionesPedidosGeneralComponent,
        AutorizacionPedidoComponent,
        AutorizacionesAjusteComponent,
        DetallesDocumentoComponent,
        FacturacionDespachosComponent,
        FacturarDespachosComponent,
        FacturasGeneradasComponent,
        FacturacionCosmitetComponent,
        LotesMedicamentosFormuladosExternaComponent,
        CambiarMedicamentoComponent,
        DetalleDispensacionComponent,
        DispensacionRealizarEntregaExternaComponent,
        NuevoPacienteComponent,
        NuevoProfesionalComponent,
        FormulacionExternaPendientesComponent,
        DispensarAutorizaDispensacionExternaComponent,
        CambiarMedicamentoComponent,
        CambioCantidadPendienteComponent,
        RegistroLlamadasComponent,
        NuevaFormulaExternaComponent,
        FacturasProcesoComponent,
        FacturacionClinicasComponent,
        I007Component,
        DepachoMultiple,
        DialogDatatableComponent,
        FacturacionConsumoComponent,
        FacturarConsumoComponent,
        E009Component,
        I012Component,
        DialogFacturaComponent,
        FirmaFacturasComponent,
        I014Component,
        DialogPedidosFacturaComponent,
        ABC1Component,
        DocumentosGeneradosAbc1Component,
        AjustarPrecioAbc1Component,
        ModificarEntregadoABCASCComponent,
        ASC1Component,
        DocumentosGeneradosAsc1Component,
        AjustarPrecioAsc1Component,
        I008Component,
        I011Component,
        AddItemsLotes,
        E017Component,
        RecepcionesParcialesFactProveedoresComponent,
        DetalleRecepcionComponent,
        FacturarRecepcionesParcialesComponent,
        FacturasGeneradasFactProveedoresComponent,
        ForceUppercaseDirective,
        T001Component,
        listarProductosT001,
        IngresarTraslado,
        PedidoBodega,
        EnFarmacia,
        Compras,
        Agotado,
        TramitePendientesComponent,
        PendientesComponent,
        DatosPendientesComponent,
        NovedadesEntrega,
        CreacionContratoClientesComponent,
        ConvertirJsonComponent,
        CronogramaDespachoComponent,
        DftButtonToggleGroupComponent,
        DialogFacturacionGrupalComponent,
        ListarDiagnosticosComponent,
        AñadirMedicamentosComponent,
        CronogramaDespachoComponent,
        VentanaDispensacionComponent,
        FirmaPacienteComponent,
        NovedadesComponent,
        I015Component,
        RegistrarTemperaturaComponent,
        ModalRegistrarTemperaturaComponent,
        I013Component,
        ProductoDisponibilidadComponent,
    ],
    bootstrap: [AppComponent], imports: [AppRoutingModule,
        BrowserAnimationsModule,
        MatSlideToggleModule,
        MaterialModule,
        FormsModule,
        MatChipsModule,
        MatTooltipModule,
        MatAutocompleteModule,
        MatListModule,
        NgxDatatableModule,
        GalleryModule,
        NgxMatTimepickerModule,
        MatFormFieldModule,
        MatInputModule,
        MatSnackBarModule,
        MatRadioModule,
        MatSidenavModule,
        MatListModule,
        MatStepperModule,
        ReactiveFormsModule,
        //NgxGalleryModule,
        NgxChartsModule], providers: [{
            provide: MatDialogRef,
            useValue: {}
        },
        MatSnackBar,
        { provide: HTTP_INTERCEPTORS, useClass: RequestInterceptorService, multi: true }, provideHttpClient(withInterceptorsFromDi(), withJsonpSupport()),] })
export class AppModule { }
