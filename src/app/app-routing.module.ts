import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SismedComponent } from './component_modules/reportes/sismed/sismed.component';
import { AppComponent } from './app.component';
import { MaterialModule } from './material/material.module';
import { AuthGuard } from './app-guard.service';

import { RutaNoPermitidaComponent } from './component_utilities/ruta-no-permitida/ruta-no-permitida.component';
import { DialogOverviewExampleComponent } from './component_utilities/dialog-overview-example/dialog-overview-example.component';

//Importación de Módulos que van en cada ruta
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

//DialogOverviewExampleDialog

const routes: Routes = [
  //Rutas a los módulos

  { path: '', redirectTo: 'home/#/Dashboard', pathMatch: 'full' },

  { path: 'home/#/Dashboard', canActivate: [AuthGuard], component: DashboardComponent, pathMatch: 'full' },
  { path: 'ordenescompra/#/ListarActas', canActivate: [AuthGuard], component: ListarActasComponent, pathMatch: 'full' },
  { path: 'pedidos/#/ListarPedidosFarmacias', canActivate: [AuthGuard], component: ListarPedidosFarmaciasComponent, pathMatch: 'full' },
  { path: 'pedidos/#/AuditarPedidos', canActivate: [AuthGuard], component: AuditarPedidosComponent, pathMatch: 'full' },
  { path: 'planillasdespacho/#/GestionarPlanillasFarmacias', canActivate: [AuthGuard], component: GestionarPlanillasFarmaciasComponent, pathMatch: 'full' },
  { path: 'parametrizacion/#/AdministracionModulos', canActivate: [AuthGuard], component: AdministracionModulosComponent, pathMatch: 'full' },
  { path: 'parametrizacion/#/ListarRoles', canActivate: [AuthGuard], component: ListarRolesComponent, pathMatch: 'full' },
  { path: 'parametrizacion/#/ListarUsuarios', canActivate: [AuthGuard], component: ListarUsuariosComponent, pathMatch: 'full' },
  { path: 'planillasdespacho/#/GestionarPlanillas', canActivate: [AuthGuard], component: GestionarPlanillasComponent, pathMatch: 'full' },
  { path: 'ordenescompra/#/ListarRecepciones', canActivate: [AuthGuard], component: ListarRecepcionesComponent, pathMatch: 'full' },
  { path: 'parametrizacion/#/OperariosBodega', canActivate: [AuthGuard], component: OperariosBodegaComponent, pathMatch: 'full' },
  { path: 'kardex/#/ConsultarExistencias', canActivate: [AuthGuard], component: ConsultarExistenciasComponent, pathMatch: 'full' },
  { path: 'pedidos/#/SeparacionPedidos', canActivate: [AuthGuard], component: SeparacionPedidosComponent, pathMatch: 'full' },
  { path: 'ordenescompra/#/ListarOrdenes', canActivate: [AuthGuard], component: ListarOrdenesComponent, pathMatch: 'full' },
  { path: 'reportes/#/DrArias', canActivate: [AuthGuard], component: DrAriasComponent, pathMatch: 'full' },
  { path: 'kardex/#/ListarProductos', canActivate: [AuthGuard], component: ListarProductosComponent, pathMatch: 'full' },
  { path: 'dispensacionHc/#/DispensacionHc', canActivate: [AuthGuard], component: DispensacionHcComponent, pathMatch: 'full' },
  { path: 'autorizaciones/#/AutorizacionesProductos', canActivate: [AuthGuard], component: AutorizacionesProductosComponent, pathMatch: 'full' },
  { path: 'pedidos/#/AsignarPedidos', canActivate: [AuthGuard], component: AsignarPedidosComponent, pathMatch: 'full' },
  { path: 'reportes/#/Sismed', canActivate: [AuthGuard], component: SismedComponent, pathMatch: 'full' },
  { path: 'kardex/#/HomologacionProductos', canActivate: [AuthGuard], component: HomologacionProductosComponent, pathMatch: 'full' },
  { path: 'reportes/#/Rotaciones', canActivate: [AuthGuard], component: RotacionesComponent, pathMatch: 'full' },
  { path: 'tutoriales/#/Tutoriales', canActivate: [AuthGuard], component: TutorialesComponent, pathMatch: 'full' },
  { path: 'documentosbodegas/#/DocumentosBodegas', canActivate: [AuthGuard], component: DocumentosBodegasComponent, pathMatch: 'full' },
  { path: 'FacturacionDespachos/#/Despacho', canActivate: [AuthGuard], component: DespachoComponent, pathMatch: 'full' },
  { path: 'FacturacionDespachos/#/FacturacionProveedores', canActivate: [AuthGuard], component: FacturacionProveedoresComponent, pathMatch: 'full' },
  { path: 'pedidos/#/ListarPedidosClientes', canActivate: [AuthGuard], component: ListarPedidosClientesComponent, pathMatch: 'full' },
  { path: 'ordenescompra/#/ListarAutorizaciones', canActivate: [AuthGuard], component: ListarAutorizacionesComponent, pathMatch: 'full' },
  { path: 'FacturacionDespachos/#/CajaGeneral', canActivate: [AuthGuard], component: CajaGeneralComponent, pathMatch: 'full' },
  { path: 'sistema/#/Logs', canActivate: [AuthGuard], component: LogsComponent, pathMatch: 'full' },
  { path: 'sistema/#/Sistema', canActivate: [AuthGuard], component: SistemaComponent, pathMatch: 'full' },
  { path: 'sistema/#/Movil', canActivate: [AuthGuard], component: MovilComponent, pathMatch: 'full' },
  { path: 'formulacionExterna/#/FormulacionExterna', canActivate: [AuthGuard], component: FormulacionExternaComponent, pathMatch: 'full' },
  { path: 'NotasProveedores/#/NotasProveedores', canActivate: [AuthGuard], component: NotasProveedoresComponent, pathMatch: 'full' },
  { path: 'FacturacionDespachos/#/Notas', canActivate: [AuthGuard], component: NotasComponent, pathMatch: 'full' },
  { path: 'gestionRotaciones/#/GestionRotaciones', canActivate: [AuthGuard], component: GestionRotacionesComponent, pathMatch: 'full' },
  { path: 'sincronizacion/#/SincronizacionDocumentos', canActivate: [AuthGuard], component: SincronizacionDocumentosComponent, pathMatch: 'full' },
  { path: 'sincronizacion/#/AsignacionCuentas', canActivate: [AuthGuard], component: AsignacionCuentasComponent, pathMatch: 'full' },
  { path: 'validaciondespachos/#/ValidacionEgresos', canActivate: [AuthGuard], component: ValidacionEgresosComponent, pathMatch: 'full' },
  { path: 'validaciondespachos/#/EntradaSalida', canActivate: [AuthGuard], component: EntradaSalidaComponent, pathMatch: 'full' },
  { path: 'ParametrizacionProductosClientes/#/ParametrizacionProductosClientes', canActivate: [AuthGuard], component: ParametrizacionProductosClientesComponent, pathMatch: 'full' },
  { path: 'auditorias/#/AuditoriaContratos', canActivate: [AuthGuard], component: AuditoriaContratosComponent, pathMatch: 'full' },
  { path: 'mensajeria/#/GestionarMensajes', canActivate: [AuthGuard], component: GestionarMensajesComponent, pathMatch: 'full' },
  { path: 'chat/#/ChatDusoft', canActivate: [AuthGuard], component: ChatDusoftComponent, pathMatch: 'full' },

  //Otras rutas

  { path: 'no_autorizado', component: DialogOverviewExampleComponent/*RutaNoPermitidaComponent*/, pathMatch: 'full' },
  { path: '**', component: DashboardComponent },
];

@NgModule({
  imports: [MaterialModule, RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }


