import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';

import {MatDialogRef} from '@angular/material/dialog';


import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MaterialModule } from './material/material.module';
import { FormsModule } from '@angular/forms';
import { MainToolbarComponent } from './component_utilities/main-toolbar/main-toolbar.component';
import { LoginComponent } from './component_modules/login/login.component';
import { SideBarMenuComponent } from './component_utilities/side-bar-menu/side-bar-menu.component';
import { GeneralLoaderComponent } from './component_utilities/general-loader/general-loader.component';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { SismedComponent } from './component_modules/reportes/sismed/sismed.component';
import { DftDatePickerComponent } from './component_utilities//dft-date-picker/dft-date-picker.component';
import { DftSelectComponent } from './component_utilities/dft-select/dft-select.component';
import { DftTituloModuloComponent } from './component_utilities/dft-titulo-modulo/dft-titulo-modulo.component';
import { AgGridModule } from 'ag-grid-angular';
//import 'ag-grid-enterprise';
import { EjemploNpxDataTableComponent } from './component_utilities/ejemplo-npx-data-table/ejemplo-npx-data-table.component';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { DftDataTableNPXComponent } from './component_utilities/dft-data-table-npx/dft-data-table-npx.component';
//--Nuevas librerias
import { MatTooltipModule } from '@angular/material/tooltip';
// import { NgxFileDropModule } from 'ngx-file-drop';
import { HttpClientModule } from '@angular/common/http';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatAutocompleteModule } from '@angular/material/autocomplete';



import { Routes, RouterModule } from "@angular/router";
import { AuthGuard } from './app-guard.service';
import { DashboardComponent } from './component_modules/home/dashboard/dashboard.component';
import { ListarActasComponent } from './component_modules/ordenescompra/listar-actas/listar-actas.component';
import { ListarPedidosFarmaciasComponent } from './component_modules/pedidos/listar-pedidos-farmacias/listar-pedidos-farmacias.component';
import { AuditarPedidosComponent } from './component_modules/pedidos/auditar-pedidos/auditar-pedidos.component';
import { GestionarPlanillasFarmaciasComponent } from './component_modules/planillasdespacho/gestionar-planillas-farmacias/gestionar-planillas-farmacias.component';
import { AdministracionModulosComponent } from './component_modules/parametrizacion/administracion-modulos/administracion-modulos.component';
import { ListarRolesComponent } from './component_modules/parametrizacion/listar-roles/listar-roles.component';
import { ListarUsuariosComponent } from './component_modules/parametrizacion/listar-usuarios/listar-usuarios.component';
import { GestionarPlanillasComponent } from './component_modules/planillasdespacho/gestionar-planillas/gestionar-planillas.component';
import { ListarRecepcionesComponent } from './component_modules/ordenescompra/listar-recepciones/listar-recepciones.component';
import { OperariosBodegaComponent } from './component_modules/parametrizacion/operarios-bodega/operarios-bodega.component';
import { ConsultarExistenciasComponent } from './component_modules/kardex/consultar-existencias/consultar-existencias.component';
import { SeparacionPedidosComponent } from './component_modules/pedidos/separacion-pedidos/separacion-pedidos.component';
import { ListarOrdenesComponent } from './component_modules/ordenescompra/listar-ordenes/listar-ordenes.component';
import { DrAriasComponent } from './component_modules/reportes/dr-arias/dr-arias.component';
import { ListarProductosComponent } from './component_modules/kardex/listar-productos/listar-productos.component';
import { DispensacionHcComponent } from './component_modules/dispensacionHc/dispensacion-hc/dispensacion-hc.component';
import { AutorizacionesProductosComponent } from './component_modules/autorizaciones/autorizaciones-productos/autorizaciones-productos.component';
import { AsignarPedidosComponent } from './component_modules/pedidos/asignar-pedidos/asignar-pedidos.component';
import { HomologacionProductosComponent } from './component_modules/kardex/homologacion-productos/homologacion-productos.component';
import { RotacionesComponent } from './component_modules/reportes/rotaciones/rotaciones.component';
import { TutorialesComponent } from './component_modules/tutoriales/tutoriales/tutoriales.component';
import { DocumentosBodegasComponent } from './component_modules/documentosbodegas/documentos-bodegas/documentos-bodegas.component';
import { DespachoComponent } from './component_modules/FacturacionDespachos/despacho/despacho.component';
import { FacturacionProveedoresComponent } from './component_modules/FacturacionDespachos/facturacion-proveedores/facturacion-proveedores.component';
import { ListarPedidosClientesComponent } from './component_modules/pedidos/listar-pedidos-clientes/listar-pedidos-clientes.component';
import { ListarAutorizacionesComponent } from './component_modules/ordenescompra/listar-autorizaciones/listar-autorizaciones.component';
import { CajaGeneralComponent } from './component_modules/FacturacionDespachos/caja-general/caja-general.component';
import { LogsComponent } from './component_modules/sistema/logs/logs.component';
import { SistemaComponent } from './component_modules/sistema/sistema/sistema.component';
import { MovilComponent } from './component_modules/sistema/movil/movil.component';
import { FormulacionExternaComponent } from './component_modules/formulacionExterna/formulacion-externa/formulacion-externa.component';
import { NotasProveedoresComponent } from './component_modules/NotasProveedores/notas-proveedores/notas-proveedores.component';
import { NotasComponent } from './component_modules/FacturacionDespachos/notas/notas.component';
import { GestionRotacionesComponent } from './component_modules/gestionRotaciones/gestion-rotaciones/gestion-rotaciones.component';
import { SincronizacionDocumentosComponent } from './component_modules/sincronizacion/sincronizacion-documentos/sincronizacion-documentos.component';
import { AsignacionCuentasComponent } from './component_modules/sincronizacion/asignacion-cuentas/asignacion-cuentas.component';
import { ValidacionEgresosComponent } from './component_modules/validaciondespachos/validacion-egresos/validacion-egresos.component';
import { EntradaSalidaComponent } from './component_modules/validaciondespachos/entrada-salida/entrada-salida.component';
import { ParametrizacionProductosClientesComponent } from './component_modules/ParametrizacionProductosClientes/parametrizacion-productos-clientes/parametrizacion-productos-clientes.component';
import { AuditoriaContratosComponent } from './component_modules/auditorias/auditoria-contratos/auditoria-contratos.component';
import { GestionarMensajesComponent } from './component_modules/mensajeria/gestionar-mensajes/gestionar-mensajes.component';
import { ChatDusoftComponent } from './component_modules/chat/chat-dusoft/chat-dusoft.component';
import { RutaNoAutorizadaContenedor } from './component_utilities/ruta-no-autorizada-contenedor/ruta-no-autorizada-contenedor.component';
import { RutaNoAutorizadaDialog } from './component_utilities/ruta-no-autorizada-dialog/ruta-no-autorizada-dialog.component';
import { EquiposIpComponent } from './component_modules/DireccionIp/equipos-ip/equipos-ip.component';
import { EquiposComponent } from './component_modules/GestionEquipos/equipos/equipos.component';
import { FacturasComponent } from './component_modules/GestionFacturas/facturas/facturas.component';
import { CalificacionesComponent } from './component_modules/GestionTalentoHumano/calificaciones/calificaciones.component';
import { RegistroTComponent } from './component_modules/GestionTalentoHumano/registro-t/registro-t.component';
import { CrearColaboradorComponent } from './component_modules/GestionTalentoHumano/crear-colaborador/crear-colaborador.component';
import { CrearPreguntaComponent } from './component_modules/GestionTalentoHumano/crear-pregunta/crear-pregunta.component';
import { BalanceCalificacionesComponent } from './component_modules/GestionTalentoHumano/balance-calificaciones/balance-calificaciones.component';
import { CargosComponent } from './component_modules/GestionTalentoHumano/cargos/cargos.component';
import { RegistroEstadoSaludComponent } from './component_modules/GestionTalentoHumano/registro-estado-salud/registro-estado-salud.component';
import { DftAlertMessageOneBtnComponent } from './component_utilities/dft-alert-message-one-btn/dft-alert-message-one-btn.component';
import { DftSelectSearchNgxComponent } from './component_utilities/dft-select-search-ngx/dft-select-search-ngx.component';
import { FormActaTecnicaRecepcionProductosComponent } from './component_modules/ordenescompra/listar-actas/form-acta-tecnica-recepcion-productos/form-acta-tecnica-recepcion-productos.component';
import { CambiarPasswordComponent } from './component_utilities/cambiar-password/cambiar-password.component';
import { FormCrearRegistroRecepcionComponent } from './component_modules/ordenescompra/listar-recepciones/form-crear-registro-recepcion/form-crear-registro-recepcion.component';
import { FormVerificarRegistroRecepcionComponent } from './component_modules/ordenescompra/listar-recepciones/form-verificar-registro-recepcion/form-verificar-registro-recepcion.component';
import { FormCrearOrdenCompraComponent, eliminarProducto } from './component_modules/ordenescompra/listar-ordenes/form-crear-orden-compra/form-crear-orden-compra.component';
import { MoleculasComponent } from './component_modules/codificacionProductos/moleculas/moleculas.component';
import { FormCargaOrdenCompra } from './component_modules/ordenescompra/listar-ordenes/form-cargar-orden-compra/form-cargar-orden-compra.component';
import { FormCorreoEnvio } from './component_modules/ordenescompra/listar-ordenes/form-correo-envio/form-correo-envio.component';
import { FormDetalleProducto } from './component_modules/ordenescompra/listar-ordenes/form-crear-orden-compra/form-detalle-producto/form-detalle-producto.component';
import { DialogConfirmComponent } from './component_modules/ordenescompra/listar-ordenes/form-cargar-orden-compra/dialog-confirm/dialog-confirm.component';
import { FileDragNDropDirective } from './component_modules/ordenescompra/listar-ordenes/form-cargar-orden-compra/file-drag-n-drop.directive';


/*const appRoutes : Routes = [
  { path: 'reportes/#/Sismed', canActivate: [AuthGuard], component: SismedComponent, pathMatch: 'full' },
  { path: 'no_autorizado', component: RutaNoPermitidaComponent, pathMatch: 'full' }
]*/


@NgModule({
  declarations: [
    AppComponent,
    MainToolbarComponent,
    LoginComponent,
    SideBarMenuComponent,
    GeneralLoaderComponent,
    SismedComponent,
    DftDatePickerComponent,
    DftSelectComponent,
    DftTituloModuloComponent,
    EjemploNpxDataTableComponent,
    DftDataTableNPXComponent,
    DashboardComponent,
    ListarActasComponent,
    ListarPedidosFarmaciasComponent,
    AuditarPedidosComponent,
    GestionarPlanillasFarmaciasComponent,
    AdministracionModulosComponent,
    ListarRolesComponent,
    ListarUsuariosComponent,
    GestionarPlanillasComponent,
    ListarRecepcionesComponent,
    OperariosBodegaComponent,
    ConsultarExistenciasComponent,
    SeparacionPedidosComponent,
    ListarOrdenesComponent,
    DrAriasComponent,
    ListarProductosComponent,
    DispensacionHcComponent,
    AutorizacionesProductosComponent,
    AsignarPedidosComponent,
    HomologacionProductosComponent,
    RotacionesComponent,
    TutorialesComponent,
    DocumentosBodegasComponent,
    DespachoComponent,
    FacturacionProveedoresComponent,
    ListarPedidosClientesComponent,
    ListarAutorizacionesComponent,
    CajaGeneralComponent,
    LogsComponent,
    SistemaComponent,
    MovilComponent,
    FormulacionExternaComponent,
    NotasProveedoresComponent,
    NotasComponent,
    GestionRotacionesComponent,
    SincronizacionDocumentosComponent,
    AsignacionCuentasComponent,
    ValidacionEgresosComponent,
    EntradaSalidaComponent,
    ParametrizacionProductosClientesComponent,
    AuditoriaContratosComponent,
    GestionarMensajesComponent,
    ChatDusoftComponent,
    RutaNoAutorizadaContenedor,
    RutaNoAutorizadaDialog,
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
    DftAlertMessageOneBtnComponent,
    DftSelectSearchNgxComponent,
    FormActaTecnicaRecepcionProductosComponent,
    CambiarPasswordComponent,
    FormCrearRegistroRecepcionComponent,
    FormVerificarRegistroRecepcionComponent,
    FormCrearOrdenCompraComponent,
    MoleculasComponent,
    FormCargaOrdenCompra,
    FormCorreoEnvio,
    FormDetalleProducto,
    eliminarProducto,
    DialogConfirmComponent,
    FileDragNDropDirective
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    MaterialModule,
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    AgGridModule.withComponents([]),
    NgxDatatableModule,
    MatTooltipModule,
    HttpClientModule,
    MatSnackBarModule,
    MatAutocompleteModule/*,
    RouterModule.forRoot(appRoutes)*/
  ],
  providers: [AuthGuard,{
    provide: MatDialogRef,
    useValue: {}
  }],
  bootstrap: [AppComponent]
})
export class AppModule { }
