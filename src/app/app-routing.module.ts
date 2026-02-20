import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SismedComponent } from './component_modules/reportes/sismed/sismed.component';
import { ConvertirJsonComponent } from './component_modules/reportes/convertir-json/convertir-json.component';
import { AppComponent } from './app.component';
import { MaterialModule } from './material/material.module';
import { AuthGuard } from './guards/auth.guard';

import { RutaNoAutorizadaContenedor } from './component_utilities/ruta-no-autorizada-contenedor/ruta-no-autorizada-contenedor.component';

//Importación de Módulos que van en cada ruta
import { DashboardComponent } from './component_modules/home/dashboard/dashboard.component';

import { ListarActasComponent } from './component_modules/ordenescompra/listar-actas/listar-actas.component';
import { AdministracionPedidosFarmaciasComponent } from './component_modules/pedidos/administracion-pedidos-farmacias/administracion-pedidos-farmacias.component';
import { RotulosComponent } from './component_modules/pedidos/rotulos/rotulos.component';
import { AuditarPedidosComponent } from './component_modules/pedidos/auditar-pedidos/auditar-pedidos.component';
import { AuditoriaPedidoComponent } from './component_modules/pedidos/auditar-pedidos/auditoria-pedido/auditoria-pedido.component';
import { GestionarPlanillasFarmaciasComponent } from './component_modules/planillasdespacho/gestionar-planillas-farmacias/gestionar-planillas-farmacias.component';
import { AdministracionModulosComponent } from './component_modules/parametrizacion/administracion-modulos/administracion-modulos.component';
import { ListarRolesComponent } from './component_modules/parametrizacion/listar-roles/listar-roles.component';
import { ListarUsuariosComponent } from './component_modules/parametrizacion/listar-usuarios/listar-usuarios.component';
import { GestionarPlanillasComponent } from './component_modules/planillasdespacho/gestionar-planillas/gestionar-planillas.component';
import { ListarRecepcionesComponent } from './component_modules/ordenescompra/listar-recepciones/listar-recepciones.component';
import { OperariosBodegaComponent } from './component_modules/parametrizacion/operarios-bodega/operarios-bodega.component';
// import { ConsultarExistenciasComponent } from './component_modules/kardex/consultar-existencias/consultar-existencias.component';
import { SeparacionPedidosComponent } from './component_modules/pedidos/separacion-pedidos/separacion-pedidos.component';
import { ListarOrdenesComponent } from './component_modules/ordenescompra/listar-ordenes/listar-ordenes.component';
import { DrAriasComponent } from './component_modules/reportes/dr-arias/dr-arias.component';
import { ListarProductosComponent } from './component_modules/kardex/listar-productos/listar-productos.component';
import { DispensacionHcComponent } from './component_modules/dispensacionHc/dispensacion-hc/dispensacion-hc.component';
import { AutorizacionesProductosComponent } from './component_modules/autorizaciones/autorizaciones-productos/autorizaciones-productos.component';
import { AutorizacionesAjusteComponent } from './component_modules/autorizaciones/autorizaciones-ajuste/autorizaciones-ajuste.component';
import { AutorizacionPedidoComponent } from './component_modules/autorizaciones/autorizacion-pedido/autorizacion-pedido.component';
import { AsignarPedidosComponent } from './component_modules/pedidos/asignar-pedidos/asignar-pedidos.component';
// import { HomologacionProductosComponent } from './component_modules/kardex/homologacion-productos/homologacion-productos.component';
import { RotacionesComponent } from './component_modules/reportes/rotaciones/rotaciones.component';
import { TutorialesComponent } from './component_modules/tutoriales/tutoriales/tutoriales.component';
import { DocumentosBodegasComponent } from './component_modules/documentosbodegas/documentos-bodegas/documentos-bodegas.component';
import { DespachoComponent } from './component_modules/FacturacionDespachos/despacho/despacho.component';
import { FacturarDespachosComponent } from './component_modules/FacturacionDespachos/despacho/facturar-despachos/facturar-despachos.component';
import { FacturarConsumoComponent } from './component_modules/FacturacionDespachos/despacho/facturar-consumo/facturar-consumo.component';
import { FacturacionProveedoresComponent } from './component_modules/FacturacionDespachos/facturacion-proveedores/facturacion-proveedores.component';
import { AdministracionPedidosComponent } from './component_modules/pedidos/administracion-pedidos/administracion-pedidos.component';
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
// import { EntradaSalidaComponent } from './component_modules/validaciondespachos/entrada-salida/entrada/entrada.component';
import { EntradaSalidaAdministradorComponent } from './component_modules/validaciondespachos/entrada-salida/entrada-salida-administrador.component';
import { ParametrizacionProductosClientesComponent } from './component_modules/ParametrizacionProductosClientes/parametrizacion-productos-clientes/parametrizacion-productos-clientes.component';
import { ModificarContratosComponent } from './component_modules/ParametrizacionProductosClientes/modificar-contrato/modificar-contrato.component';
import { AuditoriaContratosComponent } from './component_modules/auditorias/auditoria-contratos/auditoria-contratos.component';
import { AuditoriaLotesComponent } from './component_modules/auditorias/auditoria-lotes/auditoria-lotes.component';
import { GestionarMensajesComponent } from './component_modules/mensajeria/gestionar-mensajes/gestionar-mensajes.component';
import { ChatDusoftComponent } from './component_modules/chat/chat-dusoft/chat-dusoft.component';
import { ListarCodificacionProductosComponent } from './component_modules/ordenescompra/listar-codificacion-productos/listar-codificacion-productos.component'
import { ListarProductosCPComponent } from './component_modules/ordenescompra/listar-codificacion-productos/productos/listar-productos.component'
import { PqrsComponent } from './component_modules/pqrs/pqrs/pqrs.component';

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

import { GestionarPedidosClientesComponent } from './component_modules/pedidos/gestionar-pedidos-clientes/gestionar-pedidos-clientes.component';
import { GestionarPedidosFarmaciasComponent } from './component_modules/pedidos/gestionar-pedidos-farmacias/gestionar-pedidos-farmacias.component';
import { SepararPedidosComponent } from './component_modules/pedidos/separacion-pedidos/separar-pedidos/separar-pedidos.component';

import { MoleculasComponent } from './component_modules/codificacionProductos/moleculas/moleculas.component';

import { E007Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/e007/e007.component';
import { E003Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/e003/e003.component';
import { I003Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/i003/i003.component';
import { I002Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/i002/i002.component';
import { I007Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/i007/i007.component';
import { E009Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/e009/e009.component';

import { DispensarFormulaComponent } from './component_modules/dispensacionHc/dispensar-formula/dispensar-formula.component';
import { DispensarFormulaDetalleComponent } from './component_modules/dispensacionHc/dispensar-formula-detalle/dispensar-formula-detalle.component';
import { FormulacionExternaPendientesComponent } from './component_modules/formulacionExterna/formulacion-externa-pendientes/formulacion-externa-pendientes.component';
import { NuevaFormulaExternaComponent } from './component_modules/formulacionExterna/nueva-formula-externa/nueva-formula-externa.component';
import { FormulaExternaComponent } from './component_modules/formulacionExterna/formulaExterna.component';
import { I013Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/i013/i013.component';
import { I012Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/i012/i012.component';
import { I014Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/i014/i014.component';
import { ABC1Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/abc1/abc1.component';
import { ASC1Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/asc1/asc1.component';
import { I008Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/i008/i008.component';
import { I011Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/i011/i011.component';
import { E017Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/e017/e017.component';
import { T001Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/t001/t001.component';
import { I015Component } from './component_modules/documentosbodegas/documentos-bodegas/views_documentos/i015/i015.component';

import { PendientesComponent } from './component_modules/pendientes/pendientes.component'
import { FirmaPacienteComponent } from './component_modules/firmaPaciente/firma-paciente/firma-paciente.component';
import { RegistrarTemperaturaComponent } from './component_modules/temperaturas/registrar-temperatura/registrar-temperatura.component';


//DialogOverviewExampleDialog


const routes: Routes = [
  //Rutas a los módulos

  { path: '', redirectTo: 'home/Dashboard', pathMatch: 'full' },

  { path: 'home/Dashboard', canActivate: [AuthGuard], component: DashboardComponent, pathMatch: 'full' },
  { path: 'ordenescompra/ListarActas', canActivate: [AuthGuard], component: ListarActasComponent, pathMatch: 'full' },
  { path: 'pedidos/AuditarPedidos', canActivate: [AuthGuard], component: AuditarPedidosComponent, pathMatch: 'full' },
  { path: 'pedidos/AuditoriaPedidosClientes', canActivate: [AuthGuard], component: AuditoriaPedidoComponent, pathMatch: 'full', data: {tipo: 1}},
  { path: 'pedidos/AuditoriaPedidosFarmacias', canActivate: [AuthGuard], component: AuditoriaPedidoComponent, pathMatch: 'full', data: {tipo: 2}},
  { path: 'planillasdespacho/GestionarPlanillasFarmacias', canActivate: [AuthGuard], component: GestionarPlanillasFarmaciasComponent, pathMatch: 'full' },
  { path: 'parametrizacion/AdministracionModulos', canActivate: [AuthGuard], component: AdministracionModulosComponent, pathMatch: 'full' },
  { path: 'parametrizacion/ListarRoles', canActivate: [AuthGuard], component: ListarRolesComponent, pathMatch: 'full' },
  { path: 'parametrizacion/ListarUsuarios', canActivate: [AuthGuard], component: ListarUsuariosComponent, pathMatch: 'full' },
  { path: 'planillasdespacho/GestionarPlanillas', canActivate: [AuthGuard], component: GestionarPlanillasComponent, pathMatch: 'full' },
  { path: 'ordenescompra/ListarRecepciones', canActivate: [AuthGuard], component: ListarRecepcionesComponent, pathMatch: 'full' },
  { path: 'parametrizacion/OperariosBodega', canActivate: [AuthGuard], component: OperariosBodegaComponent, pathMatch: 'full' },
  { path: 'pqrs/Gestionpqrs', canActivate: [AuthGuard], component: PqrsComponent, pathMatch: 'full' },
  // { path: 'kardex/ConsultarExistencias', canActivate: [AuthGuard], component: ConsultarExistenciasComponent, pathMatch: 'full' },
  { path: 'pedidos/SeparacionPedidos', canActivate: [AuthGuard], component: SeparacionPedidosComponent, pathMatch: 'full' },
  { path: 'ordenescompra/ListarOrdenes', canActivate: [AuthGuard], component: ListarOrdenesComponent, pathMatch: 'full' },
  { path: 'reportes/DrArias', canActivate: [AuthGuard], component: DrAriasComponent, pathMatch: 'full' },
  { path: 'kardex/ListarProductos', canActivate: [AuthGuard], component: ListarProductosComponent, pathMatch: 'full' },
  { path: 'dispensacionHc/DispensacionHc', canActivate: [AuthGuard], component: DispensacionHcComponent, pathMatch: 'full' },
  { path: 'autorizaciones/AutorizacionesProductos', canActivate: [AuthGuard], component: AutorizacionesProductosComponent, pathMatch: 'full' },
  { path: 'autorizaciones/AutorizacionesAjustes', canActivate: [AuthGuard], component: AutorizacionesAjusteComponent, pathMatch: 'full' },
  { path: 'autorizaciones/AutorizacionesDetalle', canActivate: [AuthGuard], component: AutorizacionPedidoComponent, pathMatch: 'full' },
  { path: 'pedidos/AsignarPedidos', canActivate: [AuthGuard], component: AsignarPedidosComponent, pathMatch: 'full' },
  { path: 'reportes/Sismed', canActivate: [AuthGuard], component: SismedComponent, pathMatch: 'full' },
  { path: 'reportes/ConvertirJson', canActivate: [AuthGuard], component: ConvertirJsonComponent, pathMatch: 'full' },
  // { path: 'kardex/HomologacionProductos', canActivate: [AuthGuard], component: HomologacionProductosComponent, pathMatch: 'full' },
  { path: 'reportes/Rotaciones', canActivate: [AuthGuard], component: RotacionesComponent, pathMatch: 'full' },
  { path: 'tutoriales/Tutoriales', canActivate: [AuthGuard], component: TutorialesComponent, pathMatch: 'full' },
  { path: 'documentosbodegas/DocumentosBodegas', canActivate: [AuthGuard], component: DocumentosBodegasComponent, pathMatch: 'full' },
  { path: 'FacturacionDespachos/Despacho', canActivate: [AuthGuard], component: DespachoComponent, pathMatch: 'full' },
  { path: 'FacturacionDespachos/Facturar', canActivate: [AuthGuard], component: FacturarDespachosComponent, pathMatch: 'full' },
  { path: 'FacturacionDespachos/GuardarFacturaConsumo', canActivate: [AuthGuard], component: FacturarConsumoComponent, pathMatch: 'full' },
  { path: 'FacturacionDespachos/FacturacionProveedores', canActivate: [AuthGuard], component: FacturacionProveedoresComponent, pathMatch: 'full' },
  { path: 'pedidos/ListarPedidosClientes', canActivate: [AuthGuard], component: AdministracionPedidosComponent, pathMatch: 'full' },
  { path: 'parametrizacion/ParametrizacionProductosClientes', canActivate: [AuthGuard], component: ParametrizacionProductosClientesComponent, pathMatch: 'full' },
  { path: 'ordenescompra/ListarAutorizaciones', canActivate: [AuthGuard], component: ListarAutorizacionesComponent, pathMatch: 'full' },
  { path: 'FacturacionDespachos/CajaGeneral', canActivate: [AuthGuard], component: CajaGeneralComponent, pathMatch: 'full' },
  { path: 'sistema/Logs', canActivate: [AuthGuard], component: LogsComponent, pathMatch: 'full' },
  { path: 'sistema/Sistema', canActivate: [AuthGuard], component: SistemaComponent, pathMatch: 'full' },
  { path: 'sistema/Movil', canActivate: [AuthGuard], component: MovilComponent, pathMatch: 'full' },
  { path: 'formulacionExterna/FormulacionExterna', canActivate: [AuthGuard], component: FormulaExternaComponent, pathMatch: 'full' },
  { path: 'NotasProveedores/NotasProveedores', canActivate: [AuthGuard], component: NotasProveedoresComponent, pathMatch: 'full' },
  { path: 'FacturacionDespachos/Notas', canActivate: [AuthGuard], component: NotasComponent, pathMatch: 'full' },
  { path: 'gestionRotaciones/GestionRotaciones', canActivate: [AuthGuard], component: GestionRotacionesComponent, pathMatch: 'full' },
  { path: 'sincronizacion/SincronizacionDocumentos', canActivate: [AuthGuard], component: SincronizacionDocumentosComponent, pathMatch: 'full' },
  { path: 'sincronizacion/AsignacionCuentas', canActivate: [AuthGuard], component: AsignacionCuentasComponent, pathMatch: 'full' },
  { path: 'validaciondespachos/ValidacionEgresos', canActivate: [AuthGuard], component: ValidacionEgresosComponent, pathMatch: 'full' },
  { path: 'validaciondespachos/EntradaSalida', canActivate: [AuthGuard], component: EntradaSalidaAdministradorComponent, pathMatch: 'full' },
  { path: 'ParametrizacionProductosClientes/ParametrizacionProductosClientes', canActivate: [AuthGuard], component: ParametrizacionProductosClientesComponent, pathMatch: 'full' },
  { path: 'auditorias/AuditoriaContratos', canActivate: [AuthGuard], component: AuditoriaContratosComponent, pathMatch: 'full' },
  { path: 'auditorias/AuditoriaLotes', canActivate: [AuthGuard], component: AuditoriaLotesComponent, pathMatch: 'full' },
  { path: 'mensajeria/GestionarMensajes', canActivate: [AuthGuard], component: GestionarMensajesComponent, pathMatch: 'full' },
  { path: 'chat/ChatDusoft', canActivate: [AuthGuard], component: ChatDusoftComponent, pathMatch: 'full' },
  { path: 'DireccionIp/DireccionIp', canActivate: [AuthGuard], component: EquiposIpComponent, pathMatch: 'full' },
  { path: 'GestionEquipos/GestionEquipos', canActivate: [AuthGuard], component: EquiposComponent, pathMatch: 'full' },
  { path: 'gestionFacturas/GestionFacturas', canActivate: [AuthGuard], component: FacturasComponent, pathMatch: 'full' },
  { path: 'gestiontalentohumano/Calificaciones', canActivate: [AuthGuard], component: CalificacionesComponent, pathMatch: 'full' },
  { path: 'gestiontalentohumano/Registro', canActivate: [AuthGuard], component: RegistroTComponent, pathMatch: 'full' },
  { path: 'gestiontalentohumano/CrearColaborador', canActivate: [AuthGuard], component: CrearColaboradorComponent, pathMatch: 'full' },
  { path: 'gestiontalentohumano/CrearPregunta', canActivate: [AuthGuard], component: CrearPreguntaComponent, pathMatch: 'full' },
  { path: 'gestiontalentohumano/BalanceCalificaciones', canActivate: [AuthGuard], component: BalanceCalificacionesComponent, pathMatch: 'full' },
  { path: 'gestiontalentohumano/Cargos', canActivate: [AuthGuard], component: CargosComponent, pathMatch: 'full' },
  { path: 'gestiontalentohumano/RegistroDeEstadoDeSalud', canActivate: [AuthGuard], component: RegistroEstadoSaludComponent, pathMatch: 'full' },

  // { path: 'codificacionProductos/Modeculas', canActivate: [AuthGuard], component: MoleculasComponent, pathMatch: 'full' },
  { path: 'ordenescompra/ListarCodificacionProductos', canActivate: [AuthGuard], component: ListarCodificacionProductosComponent, pathMatch: 'full' },
  // { path: 'ordenescompra/ListarProductos', component: ListarProductosCPComponent, pathMatch: 'full'},
    //Pedidos Clientes
    { path: 'pedidos/Cotizacion', canActivate: [AuthGuard], component: GestionarPedidosClientesComponent, pathMatch: 'full', data: {tipo: 0}},
    { path: 'pedidos/Cotizaciones', canActivate: [AuthGuard], component: GestionarPedidosClientesComponent, pathMatch: 'full', data: {tipo: 1}},
    { path: 'pedidos/ModificarPedido', canActivate: [AuthGuard], component: GestionarPedidosClientesComponent, pathMatch: 'full', data: {pedido: true}},
    { path: 'pedidos/CarteraPedido', canActivate: [AuthGuard], component: GestionarPedidosClientesComponent, pathMatch: 'full', data: {pedido: true}},
    { path: 'pedidos/VisualizarPedido', canActivate: [AuthGuard], component: GestionarPedidosClientesComponent, pathMatch: 'full', data: {pedido: true}},

    //Pedidos Farmacias
    { path: 'pedidos/ListarPedidosFarmacias', canActivate: [AuthGuard], component: AdministracionPedidosFarmaciasComponent, pathMatch: 'full' },
    { path: 'pedidos/crearPedido', canActivate: [AuthGuard], component: GestionarPedidosFarmaciasComponent, pathMatch: 'full', data: {tipo: 0}},
    { path: 'pedidos/crearPedidos', canActivate: [AuthGuard], component: GestionarPedidosFarmaciasComponent, pathMatch: 'full', data: {tipo: 1}},

    { path: 'pedidos/SepararcionClientes', canActivate: [AuthGuard], component: SepararPedidosComponent, pathMatch: 'full', data: {tipo: 1}},
    { path: 'pedidos/SepararcionFarmacias', canActivate: [AuthGuard], component: SepararPedidosComponent, pathMatch: 'full', data: {tipo: 2}},

    { path: 'pedidos/RotulosDespachos', canActivate: [AuthGuard], component: RotulosComponent, pathMatch: 'full' },
  {
        path: 'temperaturas/listar',
        canActivate: [AuthGuard],
        component: RegistrarTemperaturaComponent,
        pathMatch: 'full',
  },

  { path: 'documentosbodegas/E007', canActivate: [AuthGuard], component: E007Component, pathMatch: 'full' },
  { path: 'documentosbodegas/E003', canActivate: [AuthGuard], component: E003Component, pathMatch: 'full' },
  { path: 'documentosbodegas/I003', canActivate: [AuthGuard], component: I003Component, pathMatch: 'full' },
  { path: 'documentosbodegas/I002', canActivate: [AuthGuard], component: I002Component, pathMatch: 'full' },
  { path: 'documentosbodegas/I007', canActivate: [AuthGuard], component: I007Component, pathMatch: 'full' },
  { path: 'documentosbodegas/E009', canActivate: [AuthGuard], component: E009Component, pathMatch: 'full' },
  { path: 'documentosbodegas/I012', canActivate: [AuthGuard], component: I012Component, pathMatch: 'full' },
  { path: 'documentosbodegas/I013', canActivate: [AuthGuard], component: I013Component, pathMatch: 'full' },
  { path: 'documentosbodegas/I014', canActivate: [AuthGuard], component: I014Component, pathMatch: 'full' },
  { path: 'documentosbodegas/ABC1', canActivate: [AuthGuard], component: ABC1Component, pathMatch: 'full' },
  { path: 'documentosbodegas/ASC1', canActivate: [AuthGuard], component: ASC1Component, pathMatch: 'full' },
  { path: 'documentosbodegas/I008', canActivate: [AuthGuard], component: I008Component, pathMatch: 'full' },
  { path: 'documentosbodegas/I011', canActivate: [AuthGuard], component: I011Component, pathMatch: 'full' },
  { path: 'documentosbodegas/E017', canActivate: [AuthGuard], component: E017Component, pathMatch: 'full' },
  { path: 'documentosbodegas/T001', canActivate: [AuthGuard], component: T001Component, pathMatch: 'full' },
  { path: 'documentosbodegas/I015', canActivate: [AuthGuard], component: I015Component, pathMatch: 'full' },

  { path: 'dispensacionHc/dispensar-formula', canActivate: [AuthGuard], component: DispensarFormulaComponent, pathMatch: 'full' },
  { path: 'dispensacionHc/dispensar-formula-detalle', canActivate: [AuthGuard], component: DispensarFormulaDetalleComponent, pathMatch: 'full' },

  { path: 'formulacionExterna/formulacion-externa-pendientes', canActivate: [AuthGuard], component: FormulacionExternaPendientesComponent, pathMatch: 'full' },


  { path: 'formulacionExterna/Formula', canActivate: [AuthGuard], component: NuevaFormulaExternaComponent, pathMatch: 'full' },
  { path: 'pendientes/TrazabilidadPendientes', canActivate: [AuthGuard], component: PendientesComponent, pathMatch: 'full' },
  { path: 'firmaPaciente/FirmaPaciente', canActivate: [AuthGuard], component: FirmaPacienteComponent, pathMatch: 'full' },
  //Otras rutas
  { path: 'no_autorizado', component: RutaNoAutorizadaContenedor, pathMatch: 'full' },
  { path: '**', component: DashboardComponent },
];

@NgModule({
  imports: [MaterialModule, RouterModule.forRoot(routes, { useHash: true })],
  exports: [RouterModule]
})
export class AppRoutingModule { }


