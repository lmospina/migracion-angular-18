import { Injectable } from '@angular/core';
import { BehaviorSubject, throwError } from 'rxjs';
import { Observable } from 'rxjs';
import * as jwt_decode from 'jwt-decode';

@Injectable({
  providedIn: 'root'
})
export class WsLoginService {

  private loggedInSource = new BehaviorSubject<boolean>(false);
  private openedSource = new BehaviorSubject<boolean>(false);
  private loaderSource = new BehaviorSubject<boolean>(false);
  private menuSource = new BehaviorSubject<[]>([]);

  loggedIn = this.loggedInSource.asObservable();
  opened_ = this.openedSource.asObservable();
  menu = this.menuSource.asObservable();
  loader = this.loaderSource.asObservable();

  userObject = `{
    "id": 1350,
    "usuario": "mauricio.barrios",
    "nombre": "MAURICIO BARRIOS",
    "token": "c55t50AG-CxAg5idW-QTGeORA5-rfT23EtH-zbJvyfQI",
    "usuario_id": 1350,
    "clave": "",
    "email": "mauricio.barrios@duanaltda.com",
    "estado": true,
    "fechaCaducidad": null,
    "descripcion": "",
    "rutaAvatar": "/images/Usuarios/Avatars/1350/1350.jpg                                                                                                                                                                                                                                                  ",
    "modulos": [{
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_15",
      "parent": "#",
      "text": "Home",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "home",
      "nombre": "Home",
      "url": "Dashboard",
      "modulo_id": 15,
      "parent_id": "#",
      "opciones": [],
      "variables": [],
      "state": "Dashboard",
      "observacion": "",
      "nodo_principal": true,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "home",
      "esPadre": true
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_16",
      "parent": "usuario_modulo_15",
      "text": "Dashboard",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "home",
      "nombre": "Dashboard",
      "url": "Dashboard",
      "modulo_id": 16,
      "parent_id": 15,
      "opciones": [{
        "id": 39,
        "nombre": "Multiple conexiones",
        "modulo_id": 16,
        "observacion": "",
        "alias": "sw_multiples_conexiones",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }],
      "variables": [],
      "state": "Dashboard",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "dashboard",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_49",
      "parent": "usuario_modulo_22",
      "text": "Actas Tecnicas Productos",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "ordenescompra",
      "nombre": "Actas Tecnicas Productos",
      "url": "ListarActas",
      "modulo_id": 49,
      "parent_id": 22,
      "opciones": [],
      "variables": [{
        "id": 1,
        "nombre": "PersonaAprueba",
        "valor": "OSCAR ANDRADE FLOREZ",
        "observacion": "persona que aprueba",
        "estado": true
      }],
      "state": "ListarActas",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "actas_tecnicas_productos",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_11",
      "parent": "usuario_modulo_8",
      "text": "Pedidos Farmacias",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "pedidos",
      "nombre": "Pedidos Farmacias",
      "url": "ListarPedidosFarmacias",
      "modulo_id": 11,
      "parent_id": 8,
      "opciones": [{
        "id": 1,
        "nombre": "Modificacion Especial Pedidos",
        "modulo_id": 11,
        "observacion": "",
        "alias": "sw_modificacion_especial_pedidos",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 2,
        "nombre": "Crear Pedido Farmacia",
        "modulo_id": 11,
        "observacion": "",
        "alias": "sw_crear_pedido",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 3,
        "nombre": "Consultar pedidos",
        "modulo_id": 11,
        "observacion": "",
        "alias": "sw_consultar_pedido",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 4,
        "nombre": "Cargar Archivo Plano",
        "modulo_id": 11,
        "observacion": "",
        "alias": "sw_cargar_plano",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 5,
        "nombre": "Modificar Pedido",
        "modulo_id": 11,
        "observacion": "",
        "alias": "sw_modificar_pedido",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 6,
        "nombre": "Eliminar Temporal",
        "modulo_id": 11,
        "observacion": "",
        "alias": "sw_eliminar_temporal",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 30,
        "nombre": "Consultar Logs",
        "modulo_id": 11,
        "observacion": "",
        "alias": "sw_consultar_logs",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 42,
        "nombre": "Anular pedidos farmacia",
        "modulo_id": 11,
        "observacion": "",
        "alias": "sw_anulacion_pedidos_farmacia",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }],
      "variables": [],
      "state": "ListarPedidosFarmacias",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "pedidos_farmacias",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_12",
      "parent": "usuario_modulo_8",
      "text": "Auditoria",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "pedidos",
      "nombre": "Auditoria",
      "url": "AuditarPedidos",
      "modulo_id": 12,
      "parent_id": 8,
      "opciones": [],
      "variables": [],
      "state": "AuditarPedidos",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": null,
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_21",
      "parent": "usuario_modulo_13",
      "text": "Gestionar Planillas Farmacias",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "planillasdespacho",
      "nombre": "Gestionar Planillas Farmacias",
      "url": "GestionarPlanillasFarmacias",
      "modulo_id": 21,
      "parent_id": 13,
      "opciones": [],
      "variables": [],
      "state": "GestionarPlanillasFarmacias",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": null,
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_2",
      "parent": "usuario_modulo_1",
      "text": "Parametrizacion Modulos",
      "icon": "glyphicon glyphicon-file",
      "carpetaRaiz": "parametrizacion",
      "nombre": "Parametrizacion Modulos",
      "url": "AdministracionModulos",
      "modulo_id": 2,
      "parent_id": 1,
      "opciones": [],
      "variables": [],
      "state": "AdministracionModulos",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": null,
      "esPadre": true
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_3",
      "parent": "usuario_modulo_2",
      "text": "Modulos",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "parametrizacion",
      "nombre": "Modulos",
      "url": "AdministracionModulos",
      "modulo_id": 3,
      "parent_id": 2,
      "opciones": [],
      "variables": [],
      "state": "AdministracionModulos",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": null,
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_4",
      "parent": "usuario_modulo_1",
      "text": "Parametrizacion Roles",
      "icon": "glyphicon glyphicon-file",
      "carpetaRaiz": "parametrizacion",
      "nombre": "Parametrizacion Roles",
      "url": "ListarRoles",
      "modulo_id": 4,
      "parent_id": 1,
      "opciones": [],
      "variables": [],
      "state": "ListarRoles",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": null,
      "esPadre": true
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_5",
      "parent": "usuario_modulo_4",
      "text": "Roles",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "parametrizacion",
      "nombre": "Roles",
      "url": "ListarRoles",
      "modulo_id": 5,
      "parent_id": 4,
      "opciones": [],
      "variables": [],
      "state": "ListarRoles",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": null,
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_6",
      "parent": "usuario_modulo_1",
      "text": "Parametrizacion Usuarios",
      "icon": "glyphicon glyphicon-file",
      "carpetaRaiz": "parametrizacion",
      "nombre": "Parametrizacion Usuarios",
      "url": "ListarUsuarios",
      "modulo_id": 6,
      "parent_id": 1,
      "opciones": [],
      "variables": [],
      "state": "ListarUsuarios",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": null,
      "esPadre": true
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_7",
      "parent": "usuario_modulo_6",
      "text": "Usuarios",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "parametrizacion",
      "nombre": "Usuarios",
      "url": "ListarUsuarios",
      "modulo_id": 7,
      "parent_id": 6,
      "opciones": [],
      "variables": [],
      "state": "ListarUsuarios",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": null,
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_14",
      "parent": "usuario_modulo_13",
      "text": "Gestionar Planillas",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "planillasdespacho",
      "nombre": "Gestionar Planillas",
      "url": "GestionarPlanillas",
      "modulo_id": 14,
      "parent_id": 13,
      "opciones": [],
      "variables": [],
      "state": "GestionarPlanillas",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": null,
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_13",
      "parent": "#",
      "text": "Planillas Despacho",
      "icon": null,
      "carpetaRaiz": "planillasdespacho",
      "nombre": "Planillas Despacho",
      "url": "GestionarPlanillas",
      "modulo_id": 13,
      "parent_id": "#",
      "opciones": [],
      "variables": [],
      "state": "GestionarPlanillas",
      "observacion": "",
      "nodo_principal": true,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "planillas_despacho",
      "esPadre": true
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_24",
      "parent": "usuario_modulo_22",
      "text": "Recepcion Mercancia",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "ordenescompra",
      "nombre": "Recepcion Mercancia",
      "url": "ListarRecepciones",
      "modulo_id": 24,
      "parent_id": 22,
      "opciones": [],
      "variables": [],
      "state": "ListarRecepciones",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": null,
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_17",
      "parent": "usuario_modulo_1",
      "text": "Operarios Bodega",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "parametrizacion",
      "nombre": "Operarios Bodega",
      "url": "OperariosBodega",
      "modulo_id": 17,
      "parent_id": 1,
      "opciones": [{
        "id": 7,
        "nombre": "Modificar orden",
        "modulo_id": 17,
        "observacion": "",
        "alias": "sw_modificar_orden",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": false
      }],
      "variables": [],
      "state": "OperariosBodega",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": null,
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_1",
      "parent": "#",
      "text": "Parametrizacion",
      "icon": null,
      "carpetaRaiz": "parametrizacion",
      "nombre": "Parametrizacion",
      "url": "AdministracionModulos",
      "modulo_id": 1,
      "parent_id": "#",
      "opciones": [],
      "variables": [],
      "state": "AdministracionModulos",
      "observacion": "",
      "nodo_principal": true,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": null,
      "esPadre": true
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_22",
      "parent": "#",
      "text": "Compras",
      "icon": null,
      "carpetaRaiz": "ordenescompras",
      "nombre": "Compras",
      "url": "ListarOrdenes",
      "modulo_id": 22,
      "parent_id": "#",
      "opciones": [],
      "variables": [],
      "state": "ListarOrdenes",
      "observacion": "",
      "nodo_principal": true,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "compras",
      "esPadre": true
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_19",
      "parent": "usuario_modulo_18",
      "text": "Consultar Existencias",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "kardex",
      "nombre": "Consultar Existencias",
      "url": "ConsultarExistencias",
      "modulo_id": 19,
      "parent_id": 18,
      "opciones": [],
      "variables": [],
      "state": "ConsultarExistencias",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": null,
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_25",
      "parent": "usuario_modulo_8",
      "text": "Separacion Pedidos",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "pedidos",
      "nombre": "Separacion Pedidos",
      "url": "SeparacionPedidos",
      "modulo_id": 25,
      "parent_id": 8,
      "opciones": [],
      "variables": [],
      "state": "SeparacionPedidos",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": null,
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_23",
      "parent": "usuario_modulo_22",
      "text": "Ordenes de Compras",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "ordenescompra",
      "nombre": "Ordenes de Compras",
      "url": "ListarOrdenes",
      "modulo_id": 23,
      "parent_id": 22,
      "opciones": [{
        "id": 24,
        "nombre": "Modificar orden",
        "modulo_id": 23,
        "observacion": "",
        "alias": "sw_modificar_orden",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 25,
        "nombre": "Bloquear Orden",
        "modulo_id": 23,
        "observacion": "",
        "alias": "sw_bloquear_orden",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 26,
        "nombre": "Subir ordenes masivas",
        "modulo_id": 23,
        "observacion": "",
        "alias": "sw_subir_ordenes_masivas",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }],
      "variables": [],
      "state": "ListarOrdenes",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "ordenes_de_compras",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_31",
      "parent": "usuario_modulo_30",
      "text": "Dr Arias",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "reportes",
      "nombre": "Dr Arias",
      "url": "DrArias",
      "modulo_id": 31,
      "parent_id": 30,
      "opciones": [],
      "variables": [],
      "state": "DrArias",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "dr_arias",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_20",
      "parent": "usuario_modulo_18",
      "text": "Movimientos",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "kardex",
      "nombre": "Movimientos",
      "url": "ListarProductos",
      "modulo_id": 20,
      "parent_id": 18,
      "opciones": [{
        "id": 8,
        "nombre": "Ver Costo",
        "modulo_id": 20,
        "observacion": "",
        "alias": "sw_ver_costo",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 9,
        "nombre": "Ver Costo Ultima Compra",
        "modulo_id": 20,
        "observacion": "",
        "alias": "sw_costo_ultima_compra",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 10,
        "nombre": "Costo Porveedor",
        "modulo_id": 20,
        "observacion": "",
        "alias": "sw_cp",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 28,
        "nombre": "Modificar existencias",
        "modulo_id": 20,
        "observacion": "",
        "alias": "sw_modificar_existencias",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }],
      "variables": [],
      "state": "ListarProductos",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": null,
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_33",
      "parent": "usuario_modulo_32",
      "text": "Dispensar Formulas",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "dispensacionHc",
      "nombre": "Dispensar Formulas",
      "url": "DispensacionHc",
      "modulo_id": 33,
      "parent_id": 32,
      "opciones": [{
        "id": 36,
        "nombre": "SwAJustarEntregaFormula",
        "modulo_id": 33,
        "observacion": "",
        "alias": "sw_ajustar_entrega_formula",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 37,
        "nombre": "SwPrivilegiosAutorizarConfrontado",
        "modulo_id": 33,
        "observacion": "",
        "alias": "sw_privilegio_autorizar_confrontado",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 43,
        "nombre": "SwDevolucionDespachado",
        "modulo_id": 33,
        "observacion": "",
        "alias": "sw_devolucion_despachado",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 44,
        "nombre": "SwCambioCodigoPendiente",
        "modulo_id": 33,
        "observacion": "",
        "alias": "sw_cambio_codigo_pendiente",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }],
      "variables": [{
        "id": 2,
        "nombre": "TranscursoDiasPermitirDevolucion",
        "valor": "1",
        "observacion": "Permite indicar cuantos días podrán transcurrir como máximo a partir de la fecha de entrega de una formula, para permitir devoluciones y cambios sobre la misma.",
        "estado": true
      }],
      "state": "DispensacionHc",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "dispensar_formulas",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_28",
      "parent": "#",
      "text": "Autorizaciones",
      "icon": null,
      "carpetaRaiz": "autorizaciones",
      "nombre": "Autorizaciones",
      "url": "AutorizacionesProductos",
      "modulo_id": 28,
      "parent_id": "#",
      "opciones": [],
      "variables": [],
      "state": "AutorizacionesProductos",
      "observacion": "",
      "nodo_principal": true,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "autorizaciones",
      "esPadre": true
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_29",
      "parent": "usuario_modulo_28",
      "text": "Productos En Pedidos",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "autorizaciones",
      "nombre": "Productos En Pedidos",
      "url": "AutorizacionesProductos",
      "modulo_id": 29,
      "parent_id": 28,
      "opciones": [{
        "id": 31,
        "nombre": "Cambiar Estado",
        "modulo_id": 29,
        "observacion": "",
        "alias": "sw_cambiar_estado",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 32,
        "nombre": "Ver notificaciones",
        "modulo_id": 29,
        "observacion": "",
        "alias": "sw_ver_notificaciones",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }],
      "variables": [],
      "state": "AutorizacionesProductos",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "productos_en_pedidos",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_9",
      "parent": "usuario_modulo_8",
      "text": "Asignacion Pedidos",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "pedidos",
      "nombre": "Asignacion Pedidos",
      "url": "AsignarPedidos",
      "modulo_id": 9,
      "parent_id": 8,
      "opciones": [{
        "id": 40,
        "nombre": "Permiso estado asignacion",
        "modulo_id": 9,
        "observacion": "",
        "alias": "sw_permiso_cambiar_estado_asignacion",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }],
      "variables": [],
      "state": "AsignarPedidos",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": null,
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_68",
      "parent": "usuario_modulo_30",
      "text": "Sismed",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "reportes",
      "nombre": "Sismed",
      "url": "Sismed",
      "modulo_id": 68,
      "parent_id": 30,
      "opciones": [],
      "variables": [],
      "state": "Sismed",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "sismed",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_36",
      "parent": "usuario_modulo_18",
      "text": "Homologacion productos",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "kardex",
      "nombre": "Homologacion productos",
      "url": "HomologacionProductos",
      "modulo_id": 36,
      "parent_id": 18,
      "opciones": [],
      "variables": [],
      "state": "HomologacionProductos",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "homologacion_productos",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_18",
      "parent": "#",
      "text": "Kardex",
      "icon": null,
      "carpetaRaiz": "kardex",
      "nombre": "Kardex",
      "url": "ListarProductos",
      "modulo_id": 18,
      "parent_id": "#",
      "opciones": [],
      "variables": [],
      "state": "ListarProductos",
      "observacion": "",
      "nodo_principal": true,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": null,
      "esPadre": true
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_53",
      "parent": "usuario_modulo_30",
      "text": "Rotaciones",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "reportes",
      "nombre": "Rotaciones",
      "url": "Rotaciones",
      "modulo_id": 53,
      "parent_id": 30,
      "opciones": [],
      "variables": [],
      "state": "Rotaciones",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "rotaciones",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_37",
      "parent": "#",
      "text": "Tutoriales",
      "icon": null,
      "carpetaRaiz": "tutoriales",
      "nombre": "Tutoriales",
      "url": "Tutoriales",
      "modulo_id": 37,
      "parent_id": "#",
      "opciones": [],
      "variables": [],
      "state": "Tutoriales",
      "observacion": "",
      "nodo_principal": true,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "tutoriales",
      "esPadre": true
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_38",
      "parent": "usuario_modulo_37",
      "text": "VideoTutoriales",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "tutoriales",
      "nombre": "VideoTutoriales",
      "url": "Tutoriales",
      "modulo_id": 38,
      "parent_id": 37,
      "opciones": [{
        "id": 38,
        "nombre": "Crear tutorial",
        "modulo_id": 38,
        "observacion": "",
        "alias": "sw_crear_tutorial",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }],
      "variables": [],
      "state": "Tutoriales",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "videotutoriales",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_40",
      "parent": "usuario_modulo_39",
      "text": "Documentos de bodega",
      "icon": "glyphicon glyphicon-file",
      "carpetaRaiz": "documentosbodegas",
      "nombre": "Documentos de bodega",
      "url": "DocumentosBodegas",
      "modulo_id": 40,
      "parent_id": 39,
      "opciones": [],
      "variables": [],
      "state": "DocumentosBodegas",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "documentos_de_bodega",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_39",
      "parent": "#",
      "text": "Bodegas",
      "icon": null,
      "carpetaRaiz": "documentosbodegas",
      "nombre": "Bodegas",
      "url": "DocumentosBodegas",
      "modulo_id": 39,
      "parent_id": "#",
      "opciones": [],
      "variables": [],
      "state": "DocumentosBodegas",
      "observacion": "",
      "nodo_principal": true,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "bodegas",
      "esPadre": true
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_43",
      "parent": "usuario_modulo_41",
      "text": "Clientes",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "FacturacionDespachos",
      "nombre": "Clientes",
      "url": "Despacho",
      "modulo_id": 43,
      "parent_id": 41,
      "opciones": [],
      "variables": [],
      "state": "Despacho",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "clientes",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_44",
      "parent": "usuario_modulo_41",
      "text": "Proveedores",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "FacturacionDespachos",
      "nombre": "Proveedores",
      "url": "FacturacionProveedores",
      "modulo_id": 44,
      "parent_id": 41,
      "opciones": [],
      "variables": [],
      "state": "FacturacionProveedores",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "proveedores",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_10",
      "parent": "usuario_modulo_8",
      "text": "Pedidos Clientes",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "pedidos",
      "nombre": "Pedidos Clientes",
      "url": "ListarPedidosClientes",
      "modulo_id": 10,
      "parent_id": 8,
      "opciones": [{
        "id": 11,
        "nombre": "Modificar Pedido",
        "modulo_id": 10,
        "observacion": "",
        "alias": "sw_modificar_pedido",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 12,
        "nombre": "Modificar estado cotizacion",
        "modulo_id": 10,
        "observacion": "",
        "alias": "sw_modificar_estado_cotizacion",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 13,
        "nombre": "Enviar Email Pedidos",
        "modulo_id": 10,
        "observacion": "",
        "alias": "sw_enviar_email_pedidos",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 14,
        "nombre": "Generar Reporte Pedidos",
        "modulo_id": 10,
        "observacion": "",
        "alias": "sw_reporte_pedidos",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 15,
        "nombre": "Observacion Cartera Pedidos",
        "modulo_id": 10,
        "observacion": "",
        "alias": "sw_observacion_cartera_pedidos",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 16,
        "nombre": "Visualizar Pedido",
        "modulo_id": 10,
        "observacion": "",
        "alias": "sw_visualizar_pedido",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 17,
        "nombre": "Crear Pedido",
        "modulo_id": 10,
        "observacion": "",
        "alias": "sw_crear_pedido",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 18,
        "nombre": "Modificar Cotizacion",
        "modulo_id": 10,
        "observacion": "",
        "alias": "sw_modificar_cotizacion",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 19,
        "nombre": "Enviar Email Cotizaciones",
        "modulo_id": 10,
        "observacion": "",
        "alias": "sw_enviar_email_cotizaciones",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 20,
        "nombre": "Generar Reporte Cotizaciones",
        "modulo_id": 10,
        "observacion": "",
        "alias": "sw_reporte_cotizaciones",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 21,
        "nombre": "Observacion Cartera Cotizaciones",
        "modulo_id": 10,
        "observacion": "",
        "alias": "sw_observacion_cartera_cotizaciones",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 22,
        "nombre": "Visualizar Cotizacion",
        "modulo_id": 10,
        "observacion": "",
        "alias": "sw_visualizar_cotizacion",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 23,
        "nombre": "Crear Cotizacion",
        "modulo_id": 10,
        "observacion": "",
        "alias": "sw_crear_cotizacion",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 27,
        "nombre": "Notificar Solicitudes",
        "modulo_id": 10,
        "observacion": "",
        "alias": "sw_notificar_aprobacion",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 29,
        "nombre": "ConsultarLogs",
        "modulo_id": 10,
        "observacion": "",
        "alias": "sw_consultar_logs",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 41,
        "nombre": "Anular pedido clientes",
        "modulo_id": 10,
        "observacion": "",
        "alias": "sw_anulacion_pedidos_clientes",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }],
      "variables": [{
        "id": 3,
        "nombre": "Clientesfarmaciacosmitet",
        "valor": "NIT-890307200,NIT-800400300,CC-1143854133,CC-88244370",
        "observacion": "Nit de los clientes a los que se pueda realizar pedidos en la bodega cosmitet desde la bodega Duana",
        "estado": true
      }],
      "state": "ListarPedidosClientes",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": null,
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_30",
      "parent": "#",
      "text": "Reportes",
      "icon": null,
      "carpetaRaiz": "reportes",
      "nombre": "Reportes",
      "url": "ReportesSistema",
      "modulo_id": 30,
      "parent_id": "#",
      "opciones": [],
      "variables": [],
      "state": "ReportesSistema",
      "observacion": "",
      "nodo_principal": true,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "reportes",
      "esPadre": true
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_45",
      "parent": "usuario_modulo_22",
      "text": "Autorizacion Compras",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "ordenescompra",
      "nombre": "Autorizacion Compras",
      "url": "ListarAutorizaciones",
      "modulo_id": 45,
      "parent_id": 22,
      "opciones": [],
      "variables": [],
      "state": "ListarAutorizaciones",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "autorizacion_compras",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_42",
      "parent": "usuario_modulo_41",
      "text": "Caja General",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "FacturacionDespachos",
      "nombre": "Caja General",
      "url": "CajaGeneral",
      "modulo_id": 42,
      "parent_id": 41,
      "opciones": [],
      "variables": [],
      "state": "CajaGeneral",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "caja_general",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_47",
      "parent": "usuario_modulo_46",
      "text": "Logs",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "sistema",
      "nombre": "Logs",
      "url": "Logs",
      "modulo_id": 47,
      "parent_id": 46,
      "opciones": [],
      "variables": [],
      "state": "Logs",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "logs",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_48",
      "parent": "usuario_modulo_46",
      "text": "Monitoreo",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "sistema",
      "nombre": "Monitoreo",
      "url": "Sistema",
      "modulo_id": 48,
      "parent_id": 46,
      "opciones": [],
      "variables": [],
      "state": "Sistema",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "monitoreo",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_55",
      "parent": "usuario_modulo_46",
      "text": "Movil",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "sistema",
      "nombre": "Movil",
      "url": "Movil",
      "modulo_id": 55,
      "parent_id": 46,
      "opciones": [],
      "variables": [],
      "state": "Movil",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "movil",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_52",
      "parent": "usuario_modulo_32",
      "text": "Formulacion Externa",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "formulacionExterna",
      "nombre": "Formulacion Externa",
      "url": "FormulacionExterna",
      "modulo_id": 52,
      "parent_id": 32,
      "opciones": [],
      "variables": [],
      "state": "FormulacionExterna",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "formulacion_externa",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_32",
      "parent": "#",
      "text": "Dispensacion",
      "icon": null,
      "carpetaRaiz": "dispensacionHc",
      "nombre": "Dispensacion",
      "url": "DispensacionHc",
      "modulo_id": 32,
      "parent_id": "#",
      "opciones": [],
      "variables": [],
      "state": "DispensacionHc",
      "observacion": "",
      "nodo_principal": true,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "dispensacion",
      "esPadre": true
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_46",
      "parent": "#",
      "text": "Sistema",
      "icon": null,
      "carpetaRaiz": "sistema",
      "nombre": "Sistema",
      "url": "Sistema",
      "modulo_id": 46,
      "parent_id": "#",
      "opciones": [],
      "variables": [],
      "state": "Sistema",
      "observacion": "",
      "nodo_principal": true,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "sistema",
      "esPadre": true
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_62",
      "parent": "usuario_modulo_41",
      "text": "Notas Proveedores",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "NotasProveedores",
      "nombre": "Notas Proveedores",
      "url": "NotasProveedores",
      "modulo_id": 62,
      "parent_id": 41,
      "opciones": [],
      "variables": [],
      "state": "NotasProveedores",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "notas_proveedores",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_54",
      "parent": "usuario_modulo_41",
      "text": "Notas",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "FacturacionDespachos",
      "nombre": "Notas",
      "url": "Notas",
      "modulo_id": 54,
      "parent_id": 41,
      "opciones": [],
      "variables": [],
      "state": "Notas",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "notas",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_56",
      "parent": "#",
      "text": "Gestion Rotaciones",
      "icon": null,
      "carpetaRaiz": "gestionRotaciones",
      "nombre": "Gestion Rotaciones",
      "url": "GestionRotaciones",
      "modulo_id": 56,
      "parent_id": "#",
      "opciones": [],
      "variables": [],
      "state": "GestionRotaciones",
      "observacion": "",
      "nodo_principal": true,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "gestion_rotaciones",
      "esPadre": true
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_57",
      "parent": "usuario_modulo_56",
      "text": "Registro",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "gestionRotaciones",
      "nombre": "Registro",
      "url": "GestionRotaciones",
      "modulo_id": 57,
      "parent_id": 56,
      "opciones": [],
      "variables": [],
      "state": "GestionRotaciones",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "registro",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_58",
      "parent": "#",
      "text": "Sincronizacion Documentos",
      "icon": null,
      "carpetaRaiz": "sincronizacion",
      "nombre": "Sincronizacion Documentos",
      "url": "SincronizacionDocumentos",
      "modulo_id": 58,
      "parent_id": "#",
      "opciones": [],
      "variables": [],
      "state": "SincronizacionDocumentos",
      "observacion": "",
      "nodo_principal": true,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "sincronizacion_documentos",
      "esPadre": true
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_60",
      "parent": "usuario_modulo_58",
      "text": "Sincronizacion Doc",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "sincronizacion",
      "nombre": "Sincronizacion Doc",
      "url": "SincronizacionDocumentos",
      "modulo_id": 60,
      "parent_id": 58,
      "opciones": [],
      "variables": [],
      "state": "SincronizacionDocumentos",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "sincronizacion_doc",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_59",
      "parent": "usuario_modulo_58",
      "text": "Asignacion de Cuentas",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "sincronizacion",
      "nombre": "Asignacion de Cuentas",
      "url": "AsignacionCuentas",
      "modulo_id": 59,
      "parent_id": 58,
      "opciones": [],
      "variables": [],
      "state": "AsignacionCuentas",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "asignacion_de_cuentas",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_27",
      "parent": "usuario_modulo_26",
      "text": "Validacion Egresos",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "validaciondespachos",
      "nombre": "Validacion Egresos",
      "url": "ValidacionEgresos",
      "modulo_id": 27,
      "parent_id": 26,
      "opciones": [],
      "variables": [],
      "state": "ValidacionEgresos",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": null,
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_61",
      "parent": "usuario_modulo_26",
      "text": "Registro Entrada y Salida",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "validaciondespachos",
      "nombre": "Registro Entrada y Salida",
      "url": "EntradaSalida",
      "modulo_id": 61,
      "parent_id": 26,
      "opciones": [],
      "variables": [],
      "state": "EntradaSalida",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "registro_entrada_y_salida",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_26",
      "parent": "#",
      "text": "Validacion Despachos",
      "icon": null,
      "carpetaRaiz": "validaciondespachos",
      "nombre": "Validacion Despachos",
      "url": "ValidacionEgresos",
      "modulo_id": 26,
      "parent_id": "#",
      "opciones": [],
      "variables": [],
      "state": "ValidacionEgresos",
      "observacion": "",
      "nodo_principal": true,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "validacion_despachos",
      "esPadre": true
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_41",
      "parent": "#",
      "text": "Facturacion",
      "icon": null,
      "carpetaRaiz": "FacturacionDespachos",
      "nombre": "Facturacion",
      "url": "Despacho",
      "modulo_id": 41,
      "parent_id": "#",
      "opciones": [],
      "variables": [],
      "state": "Despacho",
      "observacion": "",
      "nodo_principal": true,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "facturacion",
      "esPadre": true
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_63",
      "parent": "usuario_modulo_8",
      "text": "Parametrizacion Productos Clientes",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "ParametrizacionProductosClientes",
      "nombre": "Parametrizacion Productos Clientes",
      "url": "ParametrizacionProductosClientes",
      "modulo_id": 63,
      "parent_id": 8,
      "opciones": [{
        "id": 45,
        "nombre": "Permiso cambiar estado contrato",
        "modulo_id": 63,
        "observacion": "",
        "alias": "sw_permiso_cambiar_estado_contrato",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 46,
        "nombre": "Permiso modificar productos contratos",
        "modulo_id": 63,
        "observacion": "",
        "alias": "sw_permiso_modificar_productos_contratos",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 47,
        "nombre": "Permiso crear contrato",
        "modulo_id": 63,
        "observacion": "",
        "alias": "sw_permiso_crear_contrato",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 48,
        "nombre": "Permiso boton autorizar cartera",
        "modulo_id": 63,
        "observacion": "",
        "alias": "sw_boton_autorizar_cartera",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 49,
        "nombre": "Permiso actualizar contrato",
        "modulo_id": 63,
        "observacion": "",
        "alias": "sw_permiso_actualizar_contrato",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 50,
        "nombre": "Permiso agregar productos al contrato",
        "modulo_id": 63,
        "observacion": "",
        "alias": "sw_permiso_agregar_productos_contrato",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }],
      "variables": [],
      "state": "ParametrizacionProductosClientes",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "parametrizacion_productos_clientes",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_8",
      "parent": "#",
      "text": "Administracion Pedidos",
      "icon": null,
      "carpetaRaiz": "pedidos",
      "nombre": "Administracion Pedidos",
      "url": "AsignarPedidos",
      "modulo_id": 8,
      "parent_id": "#",
      "opciones": [],
      "variables": [],
      "state": "AsignarPedidos",
      "observacion": "",
      "nodo_principal": true,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "administracion_pedidos",
      "esPadre": true
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_64",
      "parent": "#",
      "text": "Auditorias",
      "icon": null,
      "carpetaRaiz": "auditorias",
      "nombre": "Auditorias",
      "url": "Auditorias",
      "modulo_id": 64,
      "parent_id": "#",
      "opciones": [],
      "variables": [],
      "state": "Auditorias",
      "observacion": "",
      "nodo_principal": true,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "auditorias",
      "esPadre": true
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_65",
      "parent": "usuario_modulo_64",
      "text": "Auditoria Contratos",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "auditorias",
      "nombre": "Auditoria Contratos",
      "url": "AuditoriaContratos",
      "modulo_id": 65,
      "parent_id": 64,
      "opciones": [],
      "variables": [],
      "state": "AuditoriaContratos",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "auditoria_contratos",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_67",
      "parent": "usuario_modulo_66",
      "text": "Gestionar Mensajes",
      "icon": "glyphicon glyphicon-list-alt",
      "carpetaRaiz": "mensajeria",
      "nombre": "Gestionar Mensajes",
      "url": "GestionarMensajes",
      "modulo_id": 67,
      "parent_id": 66,
      "opciones": [],
      "variables": [],
      "state": "GestionarMensajes",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "gestionar_mensajes",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_66",
      "parent": "#",
      "text": "Mensajes",
      "icon": null,
      "carpetaRaiz": "mensajeria",
      "nombre": "Mensajes",
      "url": "GestionarMensajes",
      "modulo_id": 66,
      "parent_id": "#",
      "opciones": [],
      "variables": [],
      "state": "GestionarMensajes",
      "observacion": "",
      "nodo_principal": true,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "mensajes",
      "esPadre": true
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_35",
      "parent": "usuario_modulo_34",
      "text": "Configuracion Chat",
      "icon": "glyphicon glyphicon-file",
      "carpetaRaiz": "chat",
      "nombre": "Configuracion Chat",
      "url": "ChatDusoft",
      "modulo_id": 35,
      "parent_id": 34,
      "opciones": [{
        "id": 33,
        "nombre": "Guardar grupos",
        "modulo_id": 35,
        "observacion": "",
        "alias": "sw_guardar_grupo",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 34,
        "nombre": "Guardar conversacion",
        "modulo_id": 35,
        "observacion": "",
        "alias": "sw_guardar_conversacion",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }, {
        "id": 35,
        "nombre": "Conversacion individual",
        "modulo_id": 35,
        "observacion": "",
        "alias": "sw_conversacion_individual",
        "estado": true,
        "seleccionado": false,
        "estado_opcion_rol": true
      }],
      "variables": [],
      "state": "ChatDusoft",
      "observacion": "",
      "nodo_principal": false,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "configuracion_chat",
      "esPadre": false
    }, {
      "prefijo": "usuario_modulo_",
      "id": "usuario_modulo_34",
      "parent": "#",
      "text": "Chat",
      "icon": null,
      "carpetaRaiz": "chat",
      "nombre": "Chat",
      "url": "ChatDusoft",
      "modulo_id": 34,
      "parent_id": "#",
      "opciones": [],
      "variables": [],
      "state": "ChatDusoft",
      "observacion": "",
      "nodo_principal": true,
      "estado": false,
      "isPadre": false,
      "swReporte": "0",
      "modulosPadre": [],
      "modulosHijo": [],
      "empresasModulos": [],
      "rolesModulos": [],
      "alias": "chat",
      "esPadre": true
    }],
    "objetoModulos": {
      "Dashboard": {
        "id": "usuario_modulo_16",
        "parent": 15,
        "nombre": "Dashboard",
        "state": "Dashboard",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {
          "sw_multiples_conexiones": true
        },
        "variables": {},
        "esPadre": false,
        "alias": "dashboard"
      },
      "ListarActas": {
        "id": "usuario_modulo_49",
        "parent": 22,
        "nombre": "Actas Tecnicas Productos",
        "state": "ListarActas",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {
          "PersonaAprueba": "OSCAR ANDRADE FLOREZ"
        },
        "esPadre": false,
        "alias": "actas_tecnicas_productos"
      },
      "ListarPedidosFarmacias": {
        "id": "usuario_modulo_11",
        "parent": 8,
        "nombre": "Pedidos Farmacias",
        "state": "ListarPedidosFarmacias",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {
          "sw_modificacion_especial_pedidos": true,
          "sw_crear_pedido": true,
          "sw_consultar_pedido": true,
          "sw_cargar_plano": true,
          "sw_modificar_pedido": true,
          "sw_eliminar_temporal": true,
          "sw_consultar_logs": true,
          "sw_anulacion_pedidos_farmacia": true
        },
        "variables": {},
        "esPadre": false,
        "alias": "pedidos_farmacias"
      },
      "AuditarPedidos": {
        "id": "usuario_modulo_12",
        "parent": 8,
        "nombre": "Auditoria",
        "state": "AuditarPedidos",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": null
      },
      "GestionarPlanillasFarmacias": {
        "id": "usuario_modulo_21",
        "parent": 13,
        "nombre": "Gestionar Planillas Farmacias",
        "state": "GestionarPlanillasFarmacias",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": null
      },
      "AdministracionModulos": {
        "id": "usuario_modulo_3",
        "parent": 2,
        "nombre": "Modulos",
        "state": "AdministracionModulos",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": null
      },
      "ListarRoles": {
        "id": "usuario_modulo_5",
        "parent": 4,
        "nombre": "Roles",
        "state": "ListarRoles",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": null
      },
      "ListarUsuarios": {
        "id": "usuario_modulo_7",
        "parent": 6,
        "nombre": "Usuarios",
        "state": "ListarUsuarios",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": null
      },
      "GestionarPlanillas": {
        "id": "usuario_modulo_14",
        "parent": 13,
        "nombre": "Gestionar Planillas",
        "state": "GestionarPlanillas",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": null
      },
      "ListarRecepciones": {
        "id": "usuario_modulo_24",
        "parent": 22,
        "nombre": "Recepcion Mercancia",
        "state": "ListarRecepciones",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": null
      },
      "OperariosBodega": {
        "id": "usuario_modulo_17",
        "parent": 1,
        "nombre": "Operarios Bodega",
        "state": "OperariosBodega",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {
          "sw_modificar_orden": false
        },
        "variables": {},
        "esPadre": false,
        "alias": null
      },
      "ConsultarExistencias": {
        "id": "usuario_modulo_19",
        "parent": 18,
        "nombre": "Consultar Existencias",
        "state": "ConsultarExistencias",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": null
      },
      "SeparacionPedidos": {
        "id": "usuario_modulo_25",
        "parent": 8,
        "nombre": "Separacion Pedidos",
        "state": "SeparacionPedidos",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": null
      },
      "ListarOrdenes": {
        "id": "usuario_modulo_23",
        "parent": 22,
        "nombre": "Ordenes de Compras",
        "state": "ListarOrdenes",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {
          "sw_modificar_orden": true,
          "sw_bloquear_orden": true,
          "sw_subir_ordenes_masivas": true
        },
        "variables": {},
        "esPadre": false,
        "alias": "ordenes_de_compras"
      },
      "DrArias": {
        "id": "usuario_modulo_31",
        "parent": 30,
        "nombre": "Dr Arias",
        "state": "DrArias",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": "dr_arias"
      },
      "ListarProductos": {
        "id": "usuario_modulo_20",
        "parent": 18,
        "nombre": "Movimientos",
        "state": "ListarProductos",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {
          "sw_ver_costo": true,
          "sw_costo_ultima_compra": true,
          "sw_cp": true,
          "sw_modificar_existencias": true
        },
        "variables": {},
        "esPadre": false,
        "alias": null
      },
      "DispensacionHc": {
        "id": "usuario_modulo_33",
        "parent": 32,
        "nombre": "Dispensar Formulas",
        "state": "DispensacionHc",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {
          "sw_ajustar_entrega_formula": true,
          "sw_privilegio_autorizar_confrontado": true,
          "sw_devolucion_despachado": true,
          "sw_cambio_codigo_pendiente": true
        },
        "variables": {
          "TranscursoDiasPermitirDevolucion": "1"
        },
        "esPadre": false,
        "alias": "dispensar_formulas"
      },
      "AutorizacionesProductos": {
        "id": "usuario_modulo_29",
        "parent": 28,
        "nombre": "Productos En Pedidos",
        "state": "AutorizacionesProductos",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {
          "sw_cambiar_estado": true,
          "sw_ver_notificaciones": true
        },
        "variables": {},
        "esPadre": false,
        "alias": "productos_en_pedidos"
      },
      "AsignarPedidos": {
        "id": "usuario_modulo_9",
        "parent": 8,
        "nombre": "Asignacion Pedidos",
        "state": "AsignarPedidos",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {
          "sw_permiso_cambiar_estado_asignacion": true
        },
        "variables": {},
        "esPadre": false,
        "alias": null
      },
      "Sismed": {
        "id": "usuario_modulo_68",
        "parent": 30,
        "nombre": "Sismed",
        "state": "Sismed",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": "sismed"
      },
      "HomologacionProductos": {
        "id": "usuario_modulo_36",
        "parent": 18,
        "nombre": "Homologacion productos",
        "state": "HomologacionProductos",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": "homologacion_productos"
      },
      "Rotaciones": {
        "id": "usuario_modulo_53",
        "parent": 30,
        "nombre": "Rotaciones",
        "state": "Rotaciones",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": "rotaciones"
      },
      "Tutoriales": {
        "id": "usuario_modulo_38",
        "parent": 37,
        "nombre": "VideoTutoriales",
        "state": "Tutoriales",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {
          "sw_crear_tutorial": true
        },
        "variables": {},
        "esPadre": false,
        "alias": "videotutoriales"
      },
      "DocumentosBodegas": {
        "id": "usuario_modulo_40",
        "parent": 39,
        "nombre": "Documentos de bodega",
        "state": "DocumentosBodegas",
        "icon": "glyphicon glyphicon-file",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": "documentos_de_bodega"
      },
      "Despacho": {
        "id": "usuario_modulo_43",
        "parent": 41,
        "nombre": "Clientes",
        "state": "Despacho",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": "clientes"
      },
      "FacturacionProveedores": {
        "id": "usuario_modulo_44",
        "parent": 41,
        "nombre": "Proveedores",
        "state": "FacturacionProveedores",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": "proveedores"
      },
      "ListarPedidosClientes": {
        "id": "usuario_modulo_10",
        "parent": 8,
        "nombre": "Pedidos Clientes",
        "state": "ListarPedidosClientes",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {
          "sw_modificar_pedido": true,
          "sw_modificar_estado_cotizacion": true,
          "sw_enviar_email_pedidos": true,
          "sw_reporte_pedidos": true,
          "sw_observacion_cartera_pedidos": true,
          "sw_visualizar_pedido": true,
          "sw_crear_pedido": true,
          "sw_modificar_cotizacion": true,
          "sw_enviar_email_cotizaciones": true,
          "sw_reporte_cotizaciones": true,
          "sw_observacion_cartera_cotizaciones": true,
          "sw_visualizar_cotizacion": true,
          "sw_crear_cotizacion": true,
          "sw_notificar_aprobacion": true,
          "sw_consultar_logs": true,
          "sw_anulacion_pedidos_clientes": true
        },
        "variables": {
          "Clientesfarmaciacosmitet": "NIT-890307200,NIT-800400300,CC-1143854133,CC-88244370"
        },
        "esPadre": false,
        "alias": null
      },
      "ListarAutorizaciones": {
        "id": "usuario_modulo_45",
        "parent": 22,
        "nombre": "Autorizacion Compras",
        "state": "ListarAutorizaciones",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": "autorizacion_compras"
      },
      "CajaGeneral": {
        "id": "usuario_modulo_42",
        "parent": 41,
        "nombre": "Caja General",
        "state": "CajaGeneral",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": "caja_general"
      },
      "Logs": {
        "id": "usuario_modulo_47",
        "parent": 46,
        "nombre": "Logs",
        "state": "Logs",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": "logs"
      },
      "Sistema": {
        "id": "usuario_modulo_48",
        "parent": 46,
        "nombre": "Monitoreo",
        "state": "Sistema",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": "monitoreo"
      },
      "Movil": {
        "id": "usuario_modulo_55",
        "parent": 46,
        "nombre": "Movil",
        "state": "Movil",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": "movil"
      },
      "FormulacionExterna": {
        "id": "usuario_modulo_52",
        "parent": 32,
        "nombre": "Formulacion Externa",
        "state": "FormulacionExterna",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": "formulacion_externa"
      },
      "NotasProveedores": {
        "id": "usuario_modulo_62",
        "parent": 41,
        "nombre": "Notas Proveedores",
        "state": "NotasProveedores",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": "notas_proveedores"
      },
      "Notas": {
        "id": "usuario_modulo_54",
        "parent": 41,
        "nombre": "Notas",
        "state": "Notas",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": "notas"
      },
      "GestionRotaciones": {
        "id": "usuario_modulo_57",
        "parent": 56,
        "nombre": "Registro",
        "state": "GestionRotaciones",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": "registro"
      },
      "SincronizacionDocumentos": {
        "id": "usuario_modulo_60",
        "parent": 58,
        "nombre": "Sincronizacion Doc",
        "state": "SincronizacionDocumentos",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": "sincronizacion_doc"
      },
      "AsignacionCuentas": {
        "id": "usuario_modulo_59",
        "parent": 58,
        "nombre": "Asignacion de Cuentas",
        "state": "AsignacionCuentas",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": "asignacion_de_cuentas"
      },
      "ValidacionEgresos": {
        "id": "usuario_modulo_27",
        "parent": 26,
        "nombre": "Validacion Egresos",
        "state": "ValidacionEgresos",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": null
      },
      "EntradaSalida": {
        "id": "usuario_modulo_61",
        "parent": 26,
        "nombre": "Registro Entrada y Salida",
        "state": "EntradaSalida",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": "registro_entrada_y_salida"
      },
      "ParametrizacionProductosClientes": {
        "id": "usuario_modulo_63",
        "parent": 8,
        "nombre": "Parametrizacion Productos Clientes",
        "state": "ParametrizacionProductosClientes",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {
          "sw_permiso_cambiar_estado_contrato": true,
          "sw_permiso_modificar_productos_contratos": true,
          "sw_permiso_crear_contrato": true,
          "sw_boton_autorizar_cartera": true,
          "sw_permiso_actualizar_contrato": true,
          "sw_permiso_agregar_productos_contrato": true
        },
        "variables": {},
        "esPadre": false,
        "alias": "parametrizacion_productos_clientes"
      },
      "AuditoriaContratos": {
        "id": "usuario_modulo_65",
        "parent": 64,
        "nombre": "Auditoria Contratos",
        "state": "AuditoriaContratos",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": "auditoria_contratos"
      },
      "GestionarMensajes": {
        "id": "usuario_modulo_67",
        "parent": 66,
        "nombre": "Gestionar Mensajes",
        "state": "GestionarMensajes",
        "icon": "glyphicon glyphicon-list-alt",
        "opciones": {},
        "variables": {},
        "esPadre": false,
        "alias": "gestionar_mensajes"
      },
      "ChatDusoft": {
        "id": "usuario_modulo_35",
        "parent": 34,
        "nombre": "Configuracion Chat",
        "state": "ChatDusoft",
        "icon": "glyphicon glyphicon-file",
        "opciones": {
          "sw_guardar_grupo": true,
          "sw_guardar_conversacion": true,
          "sw_conversacion_individual": true
        },
        "variables": {},
        "esPadre": false,
        "alias": "configuracion_chat"
      }
    },
    "empresasFarmacias": [{
      "nombre": "BODEGA BOGOTA MEDIPOL",
      "codigo": "99",
      "centrosUtilidad": [{
        "nombre": "POPAYAN MDPOL",
        "codigo": "81",
        "bodegas": [{
          "nombre": "POPAYAN MDPOL",
          "codigo": "81",
          "estado": false
        }],
        "estado": false,
        "empresaId": "99",
        "nombreEmpresa": "BODEGA BOGOTA MEDIPOL"
      }, {
        "nombre": "FATIMA MDPOL",
        "codigo": "78",
        "bodegas": [{
          "nombre": "FATIMA",
          "codigo": "78",
          "estado": false
        }],
        "estado": false,
        "empresaId": "99",
        "nombreEmpresa": "BODEGA BOGOTA MEDIPOL"
      }, {
        "nombre": "BODEGA BOGOTA MEDIPOL",
        "codigo": "2 ",
        "bodegas": [{
          "nombre": "BODEGA BOGOTA MEDIPOL",
          "codigo": "99",
          "estado": false
        }],
        "estado": false,
        "empresaId": "99",
        "nombreEmpresa": "BODEGA BOGOTA MEDIPOL"
      }, {
        "nombre": "TULUA MDPOL",
        "codigo": "85",
        "bodegas": [{
          "nombre": "TULUA MDPOL",
          "codigo": "85",
          "estado": false
        }],
        "estado": false,
        "empresaId": "99",
        "nombreEmpresa": "BODEGA BOGOTA MEDIPOL"
      }, {
        "nombre": "BQUILLA MEDIPOL",
        "codigo": "H9",
        "bodegas": [{
          "nombre": "BQUILLA MEDIPOL",
          "codigo": "H9",
          "estado": false
        }],
        "estado": false,
        "empresaId": "99",
        "nombreEmpresa": "BODEGA BOGOTA MEDIPOL"
      }, {
        "nombre": "BODEGA.BQUILLA MDPOL",
        "codigo": "97",
        "bodegas": [{
          "nombre": "BODEGA.BQUILLA MDPOL",
          "codigo": "97",
          "estado": false
        }],
        "estado": false,
        "empresaId": "99",
        "nombreEmpresa": "BODEGA BOGOTA MEDIPOL"
      }]
    }, {
      "nombre": "FARMACIAS DUANA",
      "codigo": "FD",
      "centrosUtilidad": [{
        "nombre": "VITRINA CALARCA",
        "codigo": "37",
        "bodegas": [{
          "nombre": "CALARCA",
          "codigo": "37",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }, {
        "nombre": "POPAYAN",
        "codigo": "18",
        "bodegas": [{
          "nombre": "POPAYAN",
          "codigo": "18",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }, {
        "nombre": "CHINCHINA",
        "codigo": "72",
        "bodegas": [{
          "nombre": "CHINCHINA",
          "codigo": "72",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }, {
        "nombre": "VITRINA LA UNION VALLE",
        "codigo": "44",
        "bodegas": [{
          "nombre": "VITRINA LA UNION",
          "codigo": "44",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }, {
        "nombre": "DORADA",
        "codigo": "69",
        "bodegas": [{
          "nombre": "DORADA",
          "codigo": "69",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }, {
        "nombre": "SENA SALOMIA",
        "codigo": "78",
        "bodegas": [{
          "nombre": "SENA SALOMIA",
          "codigo": "78",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }, {
        "nombre": "CAICEDONIA",
        "codigo": "21",
        "bodegas": [{
          "nombre": "CAICEDONIA",
          "codigo": "21",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }, {
        "nombre": "BOSQUE PyP",
        "codigo": "76",
        "bodegas": [{
          "nombre": "BOSQUE P Y P",
          "codigo": "76",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }, {
        "nombre": "VITRINA PIENDAMO",
        "codigo": "46",
        "bodegas": [{
          "nombre": "VITRINA PIENDAMO",
          "codigo": "46",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }, {
        "nombre": "FERROCARRILES",
        "codigo": "67",
        "bodegas": [{
          "nombre": "FERROCARRILES",
          "codigo": "67",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }, {
        "nombre": "GENOVA",
        "codigo": "88",
        "bodegas": [{
          "nombre": "GENOVA",
          "codigo": "88",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }, {
        "nombre": "MAN PALO GRANDE",
        "codigo": "54",
        "bodegas": [{
          "nombre": "MAN PALO GRANDE",
          "codigo": "54",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }, {
        "nombre": "PALMIRA",
        "codigo": "14",
        "bodegas": [{
          "nombre": "PALMIRA",
          "codigo": "14",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }, {
        "nombre": "TULUA",
        "codigo": "12",
        "bodegas": [{
          "nombre": "TULUA",
          "codigo": "12",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }, {
        "nombre": "TUMACO PUERTOS",
        "codigo": "10",
        "bodegas": [{
          "nombre": "PUERTOS TUMACO",
          "codigo": "10",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }, {
        "nombre": "PUERTO TEJADA",
        "codigo": "75",
        "bodegas": [{
          "nombre": "PUERTO TEJADA",
          "codigo": "75",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }, {
        "nombre": "YUMBO",
        "codigo": "56",
        "bodegas": [{
          "nombre": "YUMBO",
          "codigo": "56",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }, {
        "nombre": "ANSERMA",
        "codigo": "70",
        "bodegas": [{
          "nombre": "FARMACIA ANSERMA",
          "codigo": "70",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }, {
        "nombre": "BUGA",
        "codigo": "13",
        "bodegas": [{
          "nombre": "BUGA",
          "codigo": "13",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }, {
        "nombre": "PUERTOS CALI",
        "codigo": "66",
        "bodegas": [{
          "nombre": "PUERTOS CALI",
          "codigo": "66",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }, {
        "nombre": "ZARZAL",
        "codigo": "15",
        "bodegas": [{
          "nombre": "ZARZAL",
          "codigo": "15",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }, {
        "nombre": "MAGISTERIO-CALI",
        "codigo": "06",
        "bodegas": [{
          "nombre": "MAGISTERIO CALI",
          "codigo": "06",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }, {
        "nombre": "BUENAVENTURA MAGIS",
        "codigo": "08",
        "bodegas": [{
          "nombre": "BUENAV MAGIS",
          "codigo": "08",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }, {
        "nombre": "SEMAQ QUINDIO",
        "codigo": "28",
        "bodegas": [{
          "nombre": "SEMAQ QUINDIO",
          "codigo": "28",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }, {
        "nombre": "VITRINA SALAHONDA",
        "codigo": "63",
        "bodegas": [{
          "nombre": "VITRINA SALAHONDA",
          "codigo": "63",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }, {
        "nombre": "PEREIRA",
        "codigo": "64",
        "bodegas": [{
          "nombre": "PEREIRA",
          "codigo": "64",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }, {
        "nombre": "JAMUNDI",
        "codigo": "74",
        "bodegas": [{
          "nombre": "JAMUNDI",
          "codigo": "74",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }, {
        "nombre": "CARTAGO",
        "codigo": "11",
        "bodegas": [{
          "nombre": "CARTAGO",
          "codigo": "11",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }, {
        "nombre": "ROLDANILLO",
        "codigo": "16",
        "bodegas": [{
          "nombre": "ROLDANILLO",
          "codigo": "16",
          "estado": false
        }],
        "estado": false,
        "empresaId": "FD",
        "nombreEmpresa": "FARMACIAS DUANA"
      }]
    }, {
      "nombre": "BODEGA VIRTUAL DUANA",
      "codigo": "05",
      "centrosUtilidad": [{
        "nombre": "BODEGA VIRTUAL DUANA",
        "codigo": "2 ",
        "bodegas": [{
          "nombre": "BODEGA VIRTUAL DUANA",
          "codigo": "05",
          "estado": false
        }, {
          "nombre": "BODEGA TABLETEADOS",
          "codigo": "06",
          "estado": false
        }],
        "estado": false,
        "empresaId": "05",
        "nombreEmpresa": "BODEGA VIRTUAL DUANA"
      }]
    }, {
      "nombre": "CLINICA SANTA SOFIA DEL PACIFICO LTDA",
      "codigo": "02",
      "centrosUtilidad": [{
        "nombre": "SANTA SOFIA - BUENAVENTURA",
        "codigo": "02",
        "bodegas": [{
          "nombre": "FARMACIA GENERAL - SANTA SOFIA",
          "codigo": "1",
          "estado": false
        }, {
          "nombre": "FARMACIA ALTERNA",
          "codigo": "10",
          "estado": false
        }, {
          "nombre": "BODEGA ESTERILIZACION - SANTA SOFIA",
          "codigo": "11",
          "estado": false
        }, {
          "nombre": "FARMACIA CIRUGIA - SANTA SOFIA",
          "codigo": "2",
          "estado": false
        }, {
          "nombre": "BODEGA LABORATORIO - SANTA SOFIA",
          "codigo": "3",
          "estado": false
        }, {
          "nombre": "ALMACEN GENERAL - SANTA SOFIA",
          "codigo": "4",
          "estado": false
        }, {
          "nombre": "BODEGA ACTIVOS FIJOS",
          "codigo": "6",
          "estado": false
        }, {
          "nombre": "BODEGA ALTO COSTO",
          "codigo": "7",
          "estado": false
        }, {
          "nombre": "FARMACIA DE IMAGENOLOGIA",
          "codigo": "8",
          "estado": false
        }],
        "estado": false,
        "empresaId": "02",
        "nombreEmpresa": "CLINICA SANTA SOFIA DEL PACIFICO LTDA"
      }]
    }, {
      "nombre": "MINDEFENSA",
      "codigo": "BM",
      "centrosUtilidad": [{
        "nombre": "HOSPITAL CENTRAL MILITAR (HOMIC)",
        "codigo": "59",
        "bodegas": [{
          "nombre": "HOSP. CENTRAL MILITA",
          "codigo": "59",
          "estado": false
        }],
        "estado": false,
        "empresaId": "BM",
        "nombreEmpresa": "MINDEFENSA"
      }]
    }, {
      "nombre": "FARMACIA POPAYAN MEDIPOL",
      "codigo": "81",
      "centrosUtilidad": [{
        "nombre": "FARMACIA POPAYAN MEDIPOL",
        "codigo": "2 ",
        "bodegas": [{
          "nombre": "FARMACIA POPAYAN MEDIPOL",
          "codigo": "81",
          "estado": false
        }],
        "estado": false,
        "empresaId": "81",
        "nombreEmpresa": "FARMACIA POPAYAN MEDIPOL"
      }]
    }, {
      "nombre": "BOD BQUILLA DUANA",
      "codigo": "BQ",
      "centrosUtilidad": [{
        "nombre": "BQUILLA",
        "codigo": "BQ",
        "bodegas": [{
          "nombre": "BODBQUILLA",
          "codigo": "BQ",
          "estado": false
        }],
        "estado": false,
        "empresaId": "BQ",
        "nombreEmpresa": "BOD BQUILLA DUANA"
      }]
    }, {
      "nombre": "COSMITET LTDA",
      "codigo": "01",
      "centrosUtilidad": [{
        "nombre": "COSMITET - CALI",
        "codigo": "01",
        "bodegas": [{
          "nombre": "BODEGA ALTO COSTO - RD",
          "codigo": "BA",
          "estado": false
        }, {
          "nombre": "BODEGA BANCO DE SANGRE",
          "codigo": "BB",
          "estado": false
        }, {
          "nombre": "FARMACIA CIRUGIA-DUANA",
          "codigo": "BC",
          "estado": false
        }, {
          "nombre": "FARMACIA ALTERNA - REY DAVID",
          "codigo": "BF",
          "estado": false
        }, {
          "nombre": "BODEGA HEMODINAMIA R",
          "codigo": "BH",
          "estado": false
        }, {
          "nombre": "BODEGA IMAGENOLOGIA RD",
          "codigo": "BI",
          "estado": false
        }, {
          "nombre": "BODEGA LABORATORIO",
          "codigo": "BL",
          "estado": false
        }, {
          "nombre": "BODEGA ONCOLOGIA",
          "codigo": "BO",
          "estado": false
        }, {
          "nombre": "FARMACIA SOTANO - DUANA",
          "codigo": "BS",
          "estado": false
        }, {
          "nombre": "FARMACIA URG  DUANA",
          "codigo": "BU",
          "estado": false
        }, {
          "nombre": "CONSIG ALTO COSTO",
          "codigo": "CA",
          "estado": false
        }, {
          "nombre": "CONSIGNACION HEMODINAMIA HUV",
          "codigo": "CH",
          "estado": false
        }, {
          "nombre": "HOSP CARDIO Y HEMODI",
          "codigo": "HC",
          "estado": false
        }],
        "estado": false,
        "empresaId": "01",
        "nombreEmpresa": "COSMITET LTDA"
      }]
    }, {
      "nombre": "FARMACIA YUMBO",
      "codigo": "56",
      "centrosUtilidad": [{
        "nombre": "FARMACIA YUMBO",
        "codigo": "2 ",
        "bodegas": [{
          "nombre": "FARMACIA YUMBO",
          "codigo": "56",
          "estado": false
        }],
        "estado": false,
        "empresaId": "56",
        "nombreEmpresa": "FARMACIA YUMBO"
      }]
    }, {
      "nombre": "DUANA & CIA LTDA.",
      "codigo": "03",
      "centrosUtilidad": [{
        "nombre": "DUANA",
        "codigo": "1 ",
        "bodegas": [{
          "nombre": "BODEGA DUANA",
          "codigo": "03",
          "estado": false
        }, {
          "nombre": "BODEGA COSMITET",
          "codigo": "06",
          "estado": false
        }],
        "estado": false,
        "empresaId": "03",
        "nombreEmpresa": "DUANA & CIA LTDA."
      }]
    }, {
      "nombre": "FARMACIA DUANA NORTE",
      "codigo": "17",
      "centrosUtilidad": [{
        "nombre": "FARMACIA DUANA NORTE",
        "codigo": "2 ",
        "bodegas": [{
          "nombre": "DUANA NORTE",
          "codigo": "17",
          "estado": false
        }],
        "estado": false,
        "empresaId": "17",
        "nombreEmpresa": "FARMACIA DUANA NORTE"
      }]
    }],
    "empresasUsuario": [{
      "nombre": "FARMACIAS DUANA",
      "codigo": "FD",
      "centrosUtilidad": [],
      "$$hashKey": "object:11"
    }, {
      "nombre": "COSMITET LTDA",
      "codigo": "01",
      "centrosUtilidad": [],
      "$$hashKey": "object:12"
    }, {
      "nombre": "DUANA & CIA LTDA.",
      "codigo": "03",
      "centrosUtilidad": [{
        "nombre": "DUANA",
        "codigo": "1 ",
        "bodegas": [{
          "nombre": "BODEGA DUANA",
          "codigo": "03",
          "estado": false,
          "$$hashKey": "object:27"
        }, {
          "nombre": "BODEGA COSMITET",
          "codigo": "06",
          "estado": false,
          "$$hashKey": "object:28"
        }],
        "estado": false,
        "empresaId": "03",
        "nombreEmpresa": "DUANA & CIA LTDA.",
        "bodega": {
          "nombre": "BODEGA COSMITET",
          "codigo": "06",
          "estado": false,
          "$$hashKey": "object:28"
        },
        "$$hashKey": "object:24"
      }],
      "centroUtilidad": {
        "nombre": "DUANA",
        "codigo": "1 ",
        "bodegas": [{
          "nombre": "BODEGA DUANA",
          "codigo": "03",
          "estado": false,
          "$$hashKey": "object:27"
        }, {
          "nombre": "BODEGA COSMITET",
          "codigo": "06",
          "estado": false,
          "$$hashKey": "object:28"
        }],
        "estado": false,
        "empresaId": "03",
        "nombreEmpresa": "DUANA & CIA LTDA.",
        "bodega": {
          "nombre": "BODEGA COSMITET",
          "codigo": "06",
          "estado": false,
          "$$hashKey": "object:28"
        },
        "$$hashKey": "object:24"
      },
      "$$hashKey": "object:13"
    }, {
      "nombre": "BOD BQUILLA DUANA",
      "codigo": "BQ",
      "centrosUtilidad": [],
      "$$hashKey": "object:14"
    }, {
      "nombre": "FARMACIA DUANA NORTE",
      "codigo": "17",
      "centrosUtilidad": [],
      "$$hashKey": "object:15"
    }, {
      "nombre": "BODEGA VIRTUAL DUANA",
      "codigo": "05",
      "centrosUtilidad": [],
      "$$hashKey": "object:16"
    }],
    "seleccionado": false,
    "socketId": "",
    "empresa": {
      "nombre": "DUANA & CIA LTDA.",
      "codigo": "03",
      "centrosUtilidad": [{
        "nombre": "DUANA",
        "codigo": "1 ",
        "bodegas": [{
          "nombre": "BODEGA DUANA",
          "codigo": "03",
          "estado": false,
          "$$hashKey": "object:27"
        }, {
          "nombre": "BODEGA COSMITET",
          "codigo": "06",
          "estado": false,
          "$$hashKey": "object:28"
        }],
        "estado": false,
        "empresaId": "03",
        "nombreEmpresa": "DUANA & CIA LTDA.",
        "bodega": {
          "nombre": "BODEGA COSMITET",
          "codigo": "06",
          "estado": false,
          "$$hashKey": "object:28"
        },
        "$$hashKey": "object:24"
      }],
      "centroUtilidad": {
        "nombre": "DUANA",
        "codigo": "1 ",
        "bodegas": [{
          "nombre": "BODEGA DUANA",
          "codigo": "03",
          "estado": false,
          "$$hashKey": "object:27"
        }, {
          "nombre": "BODEGA COSMITET",
          "codigo": "06",
          "estado": false,
          "$$hashKey": "object:28"
        }],
        "estado": false,
        "empresaId": "03",
        "nombreEmpresa": "DUANA & CIA LTDA.",
        "bodega": {
          "nombre": "BODEGA COSMITET",
          "codigo": "06",
          "estado": false,
          "$$hashKey": "object:28"
        },
        "$$hashKey": "object:24"
      },
      "$$hashKey": "object:13"
    },
    "moduloActual": {
      "id": "usuario_modulo_68",
      "parent": 30,
      "nombre": "Sismed",
      "state": "Sismed",
      "icon": "glyphicon glyphicon-list-alt",
      "opciones": {},
      "variables": {},
      "esPadre": false,
      "alias": "sismed"
    }
  }`;
  token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOjEzNTAsInVzZXJJbmZvIjoie1wiaWRcIjoxMzUwLFwidXN1YXJpb1wiOlwibWF1cmljaW8uYmFycmlvc1wiLFwibm9tYnJlXCI6XCJNQVVSSUNJTyBCQVJSSU9TXCIsXCJ0b2tlblwiOlwiYzU1dDUwQUctQ3hBZzVpZFctUVRHZU9SQTUtcmZUMjNFdEgtemJKdnlmUUlcIixcInVzdWFyaW9faWRcIjoxMzUwLFwiY2xhdmVcIjpcIlwiLFwiZW1haWxcIjpcIm1hdXJpY2lvLmJhcnJpb3NAZHVhbmFsdGRhLmNvbVwiLFwiZXN0YWRvXCI6dHJ1ZSxcImZlY2hhQ2FkdWNpZGFkXCI6bnVsbCxcImRlc2NyaXBjaW9uXCI6XCJcIixcInJ1dGFBdmF0YXJcIjpcIi9pbWFnZXMvVXN1YXJpb3MvQXZhdGFycy8xMzUwLzEzNTAuanBnICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBcIixcIm1vZHVsb3NcIjpbe1wicHJlZmlqb1wiOlwidXN1YXJpb19tb2R1bG9fXCIsXCJpZFwiOlwidXN1YXJpb19tb2R1bG9fMTVcIixcInBhcmVudFwiOlwiI1wiLFwidGV4dFwiOlwiSG9tZVwiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwiY2FycGV0YVJhaXpcIjpcImhvbWVcIixcIm5vbWJyZVwiOlwiSG9tZVwiLFwidXJsXCI6XCJEYXNoYm9hcmRcIixcIm1vZHVsb19pZFwiOjE1LFwicGFyZW50X2lkXCI6XCIjXCIsXCJvcGNpb25lc1wiOltdLFwidmFyaWFibGVzXCI6W10sXCJzdGF0ZVwiOlwiRGFzaGJvYXJkXCIsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJub2RvX3ByaW5jaXBhbFwiOnRydWUsXCJlc3RhZG9cIjpmYWxzZSxcImlzUGFkcmVcIjpmYWxzZSxcInN3UmVwb3J0ZVwiOlwiMFwiLFwibW9kdWxvc1BhZHJlXCI6W10sXCJtb2R1bG9zSGlqb1wiOltdLFwiZW1wcmVzYXNNb2R1bG9zXCI6W10sXCJyb2xlc01vZHVsb3NcIjpbXSxcImFsaWFzXCI6XCJob21lXCIsXCJlc1BhZHJlXCI6dHJ1ZX0se1wicHJlZmlqb1wiOlwidXN1YXJpb19tb2R1bG9fXCIsXCJpZFwiOlwidXN1YXJpb19tb2R1bG9fMTZcIixcInBhcmVudFwiOlwidXN1YXJpb19tb2R1bG9fMTVcIixcInRleHRcIjpcIkRhc2hib2FyZFwiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwiY2FycGV0YVJhaXpcIjpcImhvbWVcIixcIm5vbWJyZVwiOlwiRGFzaGJvYXJkXCIsXCJ1cmxcIjpcIkRhc2hib2FyZFwiLFwibW9kdWxvX2lkXCI6MTYsXCJwYXJlbnRfaWRcIjoxNSxcIm9wY2lvbmVzXCI6W3tcImlkXCI6MzksXCJub21icmVcIjpcIk11bHRpcGxlIGNvbmV4aW9uZXNcIixcIm1vZHVsb19pZFwiOjE2LFwib2JzZXJ2YWNpb25cIjpcIlwiLFwiYWxpYXNcIjpcInN3X211bHRpcGxlc19jb25leGlvbmVzXCIsXCJlc3RhZG9cIjp0cnVlLFwic2VsZWNjaW9uYWRvXCI6ZmFsc2UsXCJlc3RhZG9fb3BjaW9uX3JvbFwiOnRydWV9XSxcInZhcmlhYmxlc1wiOltdLFwic3RhdGVcIjpcIkRhc2hib2FyZFwiLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwibm9kb19wcmluY2lwYWxcIjpmYWxzZSxcImVzdGFkb1wiOmZhbHNlLFwiaXNQYWRyZVwiOmZhbHNlLFwic3dSZXBvcnRlXCI6XCIwXCIsXCJtb2R1bG9zUGFkcmVcIjpbXSxcIm1vZHVsb3NIaWpvXCI6W10sXCJlbXByZXNhc01vZHVsb3NcIjpbXSxcInJvbGVzTW9kdWxvc1wiOltdLFwiYWxpYXNcIjpcImRhc2hib2FyZFwiLFwiZXNQYWRyZVwiOmZhbHNlfSx7XCJwcmVmaWpvXCI6XCJ1c3VhcmlvX21vZHVsb19cIixcImlkXCI6XCJ1c3VhcmlvX21vZHVsb180OVwiLFwicGFyZW50XCI6XCJ1c3VhcmlvX21vZHVsb18yMlwiLFwidGV4dFwiOlwiQWN0YXMgVGVjbmljYXMgUHJvZHVjdG9zXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJjYXJwZXRhUmFpelwiOlwib3JkZW5lc2NvbXByYVwiLFwibm9tYnJlXCI6XCJBY3RhcyBUZWNuaWNhcyBQcm9kdWN0b3NcIixcInVybFwiOlwiTGlzdGFyQWN0YXNcIixcIm1vZHVsb19pZFwiOjQ5LFwicGFyZW50X2lkXCI6MjIsXCJvcGNpb25lc1wiOltdLFwidmFyaWFibGVzXCI6W3tcImlkXCI6MSxcIm5vbWJyZVwiOlwiUGVyc29uYUFwcnVlYmFcIixcInZhbG9yXCI6XCJPU0NBUiBBTkRSQURFIEZMT1JFWlwiLFwib2JzZXJ2YWNpb25cIjpcInBlcnNvbmEgcXVlIGFwcnVlYmFcIixcImVzdGFkb1wiOnRydWV9XSxcInN0YXRlXCI6XCJMaXN0YXJBY3Rhc1wiLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwibm9kb19wcmluY2lwYWxcIjpmYWxzZSxcImVzdGFkb1wiOmZhbHNlLFwiaXNQYWRyZVwiOmZhbHNlLFwic3dSZXBvcnRlXCI6XCIwXCIsXCJtb2R1bG9zUGFkcmVcIjpbXSxcIm1vZHVsb3NIaWpvXCI6W10sXCJlbXByZXNhc01vZHVsb3NcIjpbXSxcInJvbGVzTW9kdWxvc1wiOltdLFwiYWxpYXNcIjpcImFjdGFzX3RlY25pY2FzX3Byb2R1Y3Rvc1wiLFwiZXNQYWRyZVwiOmZhbHNlfSx7XCJwcmVmaWpvXCI6XCJ1c3VhcmlvX21vZHVsb19cIixcImlkXCI6XCJ1c3VhcmlvX21vZHVsb18xMVwiLFwicGFyZW50XCI6XCJ1c3VhcmlvX21vZHVsb184XCIsXCJ0ZXh0XCI6XCJQZWRpZG9zIEZhcm1hY2lhc1wiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwiY2FycGV0YVJhaXpcIjpcInBlZGlkb3NcIixcIm5vbWJyZVwiOlwiUGVkaWRvcyBGYXJtYWNpYXNcIixcInVybFwiOlwiTGlzdGFyUGVkaWRvc0Zhcm1hY2lhc1wiLFwibW9kdWxvX2lkXCI6MTEsXCJwYXJlbnRfaWRcIjo4LFwib3BjaW9uZXNcIjpbe1wiaWRcIjoxLFwibm9tYnJlXCI6XCJNb2RpZmljYWNpb24gRXNwZWNpYWwgUGVkaWRvc1wiLFwibW9kdWxvX2lkXCI6MTEsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJhbGlhc1wiOlwic3dfbW9kaWZpY2FjaW9uX2VzcGVjaWFsX3BlZGlkb3NcIixcImVzdGFkb1wiOnRydWUsXCJzZWxlY2Npb25hZG9cIjpmYWxzZSxcImVzdGFkb19vcGNpb25fcm9sXCI6dHJ1ZX0se1wiaWRcIjoyLFwibm9tYnJlXCI6XCJDcmVhciBQZWRpZG8gRmFybWFjaWFcIixcIm1vZHVsb19pZFwiOjExLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwiYWxpYXNcIjpcInN3X2NyZWFyX3BlZGlkb1wiLFwiZXN0YWRvXCI6dHJ1ZSxcInNlbGVjY2lvbmFkb1wiOmZhbHNlLFwiZXN0YWRvX29wY2lvbl9yb2xcIjp0cnVlfSx7XCJpZFwiOjMsXCJub21icmVcIjpcIkNvbnN1bHRhciBwZWRpZG9zXCIsXCJtb2R1bG9faWRcIjoxMSxcIm9ic2VydmFjaW9uXCI6XCJcIixcImFsaWFzXCI6XCJzd19jb25zdWx0YXJfcGVkaWRvXCIsXCJlc3RhZG9cIjp0cnVlLFwic2VsZWNjaW9uYWRvXCI6ZmFsc2UsXCJlc3RhZG9fb3BjaW9uX3JvbFwiOnRydWV9LHtcImlkXCI6NCxcIm5vbWJyZVwiOlwiQ2FyZ2FyIEFyY2hpdm8gUGxhbm9cIixcIm1vZHVsb19pZFwiOjExLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwiYWxpYXNcIjpcInN3X2Nhcmdhcl9wbGFub1wiLFwiZXN0YWRvXCI6dHJ1ZSxcInNlbGVjY2lvbmFkb1wiOmZhbHNlLFwiZXN0YWRvX29wY2lvbl9yb2xcIjp0cnVlfSx7XCJpZFwiOjUsXCJub21icmVcIjpcIk1vZGlmaWNhciBQZWRpZG9cIixcIm1vZHVsb19pZFwiOjExLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwiYWxpYXNcIjpcInN3X21vZGlmaWNhcl9wZWRpZG9cIixcImVzdGFkb1wiOnRydWUsXCJzZWxlY2Npb25hZG9cIjpmYWxzZSxcImVzdGFkb19vcGNpb25fcm9sXCI6dHJ1ZX0se1wiaWRcIjo2LFwibm9tYnJlXCI6XCJFbGltaW5hciBUZW1wb3JhbFwiLFwibW9kdWxvX2lkXCI6MTEsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJhbGlhc1wiOlwic3dfZWxpbWluYXJfdGVtcG9yYWxcIixcImVzdGFkb1wiOnRydWUsXCJzZWxlY2Npb25hZG9cIjpmYWxzZSxcImVzdGFkb19vcGNpb25fcm9sXCI6dHJ1ZX0se1wiaWRcIjozMCxcIm5vbWJyZVwiOlwiQ29uc3VsdGFyIExvZ3NcIixcIm1vZHVsb19pZFwiOjExLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwiYWxpYXNcIjpcInN3X2NvbnN1bHRhcl9sb2dzXCIsXCJlc3RhZG9cIjp0cnVlLFwic2VsZWNjaW9uYWRvXCI6ZmFsc2UsXCJlc3RhZG9fb3BjaW9uX3JvbFwiOnRydWV9LHtcImlkXCI6NDIsXCJub21icmVcIjpcIkFudWxhciBwZWRpZG9zIGZhcm1hY2lhXCIsXCJtb2R1bG9faWRcIjoxMSxcIm9ic2VydmFjaW9uXCI6XCJcIixcImFsaWFzXCI6XCJzd19hbnVsYWNpb25fcGVkaWRvc19mYXJtYWNpYVwiLFwiZXN0YWRvXCI6dHJ1ZSxcInNlbGVjY2lvbmFkb1wiOmZhbHNlLFwiZXN0YWRvX29wY2lvbl9yb2xcIjp0cnVlfV0sXCJ2YXJpYWJsZXNcIjpbXSxcInN0YXRlXCI6XCJMaXN0YXJQZWRpZG9zRmFybWFjaWFzXCIsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJub2RvX3ByaW5jaXBhbFwiOmZhbHNlLFwiZXN0YWRvXCI6ZmFsc2UsXCJpc1BhZHJlXCI6ZmFsc2UsXCJzd1JlcG9ydGVcIjpcIjBcIixcIm1vZHVsb3NQYWRyZVwiOltdLFwibW9kdWxvc0hpam9cIjpbXSxcImVtcHJlc2FzTW9kdWxvc1wiOltdLFwicm9sZXNNb2R1bG9zXCI6W10sXCJhbGlhc1wiOlwicGVkaWRvc19mYXJtYWNpYXNcIixcImVzUGFkcmVcIjpmYWxzZX0se1wicHJlZmlqb1wiOlwidXN1YXJpb19tb2R1bG9fXCIsXCJpZFwiOlwidXN1YXJpb19tb2R1bG9fMTJcIixcInBhcmVudFwiOlwidXN1YXJpb19tb2R1bG9fOFwiLFwidGV4dFwiOlwiQXVkaXRvcmlhXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJjYXJwZXRhUmFpelwiOlwicGVkaWRvc1wiLFwibm9tYnJlXCI6XCJBdWRpdG9yaWFcIixcInVybFwiOlwiQXVkaXRhclBlZGlkb3NcIixcIm1vZHVsb19pZFwiOjEyLFwicGFyZW50X2lkXCI6OCxcIm9wY2lvbmVzXCI6W10sXCJ2YXJpYWJsZXNcIjpbXSxcInN0YXRlXCI6XCJBdWRpdGFyUGVkaWRvc1wiLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwibm9kb19wcmluY2lwYWxcIjpmYWxzZSxcImVzdGFkb1wiOmZhbHNlLFwiaXNQYWRyZVwiOmZhbHNlLFwic3dSZXBvcnRlXCI6XCIwXCIsXCJtb2R1bG9zUGFkcmVcIjpbXSxcIm1vZHVsb3NIaWpvXCI6W10sXCJlbXByZXNhc01vZHVsb3NcIjpbXSxcInJvbGVzTW9kdWxvc1wiOltdLFwiYWxpYXNcIjpudWxsLFwiZXNQYWRyZVwiOmZhbHNlfSx7XCJwcmVmaWpvXCI6XCJ1c3VhcmlvX21vZHVsb19cIixcImlkXCI6XCJ1c3VhcmlvX21vZHVsb18yMVwiLFwicGFyZW50XCI6XCJ1c3VhcmlvX21vZHVsb18xM1wiLFwidGV4dFwiOlwiR2VzdGlvbmFyIFBsYW5pbGxhcyBGYXJtYWNpYXNcIixcImljb25cIjpcImdseXBoaWNvbiBnbHlwaGljb24tbGlzdC1hbHRcIixcImNhcnBldGFSYWl6XCI6XCJwbGFuaWxsYXNkZXNwYWNob1wiLFwibm9tYnJlXCI6XCJHZXN0aW9uYXIgUGxhbmlsbGFzIEZhcm1hY2lhc1wiLFwidXJsXCI6XCJHZXN0aW9uYXJQbGFuaWxsYXNGYXJtYWNpYXNcIixcIm1vZHVsb19pZFwiOjIxLFwicGFyZW50X2lkXCI6MTMsXCJvcGNpb25lc1wiOltdLFwidmFyaWFibGVzXCI6W10sXCJzdGF0ZVwiOlwiR2VzdGlvbmFyUGxhbmlsbGFzRmFybWFjaWFzXCIsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJub2RvX3ByaW5jaXBhbFwiOmZhbHNlLFwiZXN0YWRvXCI6ZmFsc2UsXCJpc1BhZHJlXCI6ZmFsc2UsXCJzd1JlcG9ydGVcIjpcIjBcIixcIm1vZHVsb3NQYWRyZVwiOltdLFwibW9kdWxvc0hpam9cIjpbXSxcImVtcHJlc2FzTW9kdWxvc1wiOltdLFwicm9sZXNNb2R1bG9zXCI6W10sXCJhbGlhc1wiOm51bGwsXCJlc1BhZHJlXCI6ZmFsc2V9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzJcIixcInBhcmVudFwiOlwidXN1YXJpb19tb2R1bG9fMVwiLFwidGV4dFwiOlwiUGFyYW1ldHJpemFjaW9uIE1vZHVsb3NcIixcImljb25cIjpcImdseXBoaWNvbiBnbHlwaGljb24tZmlsZVwiLFwiY2FycGV0YVJhaXpcIjpcInBhcmFtZXRyaXphY2lvblwiLFwibm9tYnJlXCI6XCJQYXJhbWV0cml6YWNpb24gTW9kdWxvc1wiLFwidXJsXCI6XCJBZG1pbmlzdHJhY2lvbk1vZHVsb3NcIixcIm1vZHVsb19pZFwiOjIsXCJwYXJlbnRfaWRcIjoxLFwib3BjaW9uZXNcIjpbXSxcInZhcmlhYmxlc1wiOltdLFwic3RhdGVcIjpcIkFkbWluaXN0cmFjaW9uTW9kdWxvc1wiLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwibm9kb19wcmluY2lwYWxcIjpmYWxzZSxcImVzdGFkb1wiOmZhbHNlLFwiaXNQYWRyZVwiOmZhbHNlLFwic3dSZXBvcnRlXCI6XCIwXCIsXCJtb2R1bG9zUGFkcmVcIjpbXSxcIm1vZHVsb3NIaWpvXCI6W10sXCJlbXByZXNhc01vZHVsb3NcIjpbXSxcInJvbGVzTW9kdWxvc1wiOltdLFwiYWxpYXNcIjpudWxsLFwiZXNQYWRyZVwiOnRydWV9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzNcIixcInBhcmVudFwiOlwidXN1YXJpb19tb2R1bG9fMlwiLFwidGV4dFwiOlwiTW9kdWxvc1wiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwiY2FycGV0YVJhaXpcIjpcInBhcmFtZXRyaXphY2lvblwiLFwibm9tYnJlXCI6XCJNb2R1bG9zXCIsXCJ1cmxcIjpcIkFkbWluaXN0cmFjaW9uTW9kdWxvc1wiLFwibW9kdWxvX2lkXCI6MyxcInBhcmVudF9pZFwiOjIsXCJvcGNpb25lc1wiOltdLFwidmFyaWFibGVzXCI6W10sXCJzdGF0ZVwiOlwiQWRtaW5pc3RyYWNpb25Nb2R1bG9zXCIsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJub2RvX3ByaW5jaXBhbFwiOmZhbHNlLFwiZXN0YWRvXCI6ZmFsc2UsXCJpc1BhZHJlXCI6ZmFsc2UsXCJzd1JlcG9ydGVcIjpcIjBcIixcIm1vZHVsb3NQYWRyZVwiOltdLFwibW9kdWxvc0hpam9cIjpbXSxcImVtcHJlc2FzTW9kdWxvc1wiOltdLFwicm9sZXNNb2R1bG9zXCI6W10sXCJhbGlhc1wiOm51bGwsXCJlc1BhZHJlXCI6ZmFsc2V9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzRcIixcInBhcmVudFwiOlwidXN1YXJpb19tb2R1bG9fMVwiLFwidGV4dFwiOlwiUGFyYW1ldHJpemFjaW9uIFJvbGVzXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWZpbGVcIixcImNhcnBldGFSYWl6XCI6XCJwYXJhbWV0cml6YWNpb25cIixcIm5vbWJyZVwiOlwiUGFyYW1ldHJpemFjaW9uIFJvbGVzXCIsXCJ1cmxcIjpcIkxpc3RhclJvbGVzXCIsXCJtb2R1bG9faWRcIjo0LFwicGFyZW50X2lkXCI6MSxcIm9wY2lvbmVzXCI6W10sXCJ2YXJpYWJsZXNcIjpbXSxcInN0YXRlXCI6XCJMaXN0YXJSb2xlc1wiLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwibm9kb19wcmluY2lwYWxcIjpmYWxzZSxcImVzdGFkb1wiOmZhbHNlLFwiaXNQYWRyZVwiOmZhbHNlLFwic3dSZXBvcnRlXCI6XCIwXCIsXCJtb2R1bG9zUGFkcmVcIjpbXSxcIm1vZHVsb3NIaWpvXCI6W10sXCJlbXByZXNhc01vZHVsb3NcIjpbXSxcInJvbGVzTW9kdWxvc1wiOltdLFwiYWxpYXNcIjpudWxsLFwiZXNQYWRyZVwiOnRydWV9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzVcIixcInBhcmVudFwiOlwidXN1YXJpb19tb2R1bG9fNFwiLFwidGV4dFwiOlwiUm9sZXNcIixcImljb25cIjpcImdseXBoaWNvbiBnbHlwaGljb24tbGlzdC1hbHRcIixcImNhcnBldGFSYWl6XCI6XCJwYXJhbWV0cml6YWNpb25cIixcIm5vbWJyZVwiOlwiUm9sZXNcIixcInVybFwiOlwiTGlzdGFyUm9sZXNcIixcIm1vZHVsb19pZFwiOjUsXCJwYXJlbnRfaWRcIjo0LFwib3BjaW9uZXNcIjpbXSxcInZhcmlhYmxlc1wiOltdLFwic3RhdGVcIjpcIkxpc3RhclJvbGVzXCIsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJub2RvX3ByaW5jaXBhbFwiOmZhbHNlLFwiZXN0YWRvXCI6ZmFsc2UsXCJpc1BhZHJlXCI6ZmFsc2UsXCJzd1JlcG9ydGVcIjpcIjBcIixcIm1vZHVsb3NQYWRyZVwiOltdLFwibW9kdWxvc0hpam9cIjpbXSxcImVtcHJlc2FzTW9kdWxvc1wiOltdLFwicm9sZXNNb2R1bG9zXCI6W10sXCJhbGlhc1wiOm51bGwsXCJlc1BhZHJlXCI6ZmFsc2V9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzZcIixcInBhcmVudFwiOlwidXN1YXJpb19tb2R1bG9fMVwiLFwidGV4dFwiOlwiUGFyYW1ldHJpemFjaW9uIFVzdWFyaW9zXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWZpbGVcIixcImNhcnBldGFSYWl6XCI6XCJwYXJhbWV0cml6YWNpb25cIixcIm5vbWJyZVwiOlwiUGFyYW1ldHJpemFjaW9uIFVzdWFyaW9zXCIsXCJ1cmxcIjpcIkxpc3RhclVzdWFyaW9zXCIsXCJtb2R1bG9faWRcIjo2LFwicGFyZW50X2lkXCI6MSxcIm9wY2lvbmVzXCI6W10sXCJ2YXJpYWJsZXNcIjpbXSxcInN0YXRlXCI6XCJMaXN0YXJVc3Vhcmlvc1wiLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwibm9kb19wcmluY2lwYWxcIjpmYWxzZSxcImVzdGFkb1wiOmZhbHNlLFwiaXNQYWRyZVwiOmZhbHNlLFwic3dSZXBvcnRlXCI6XCIwXCIsXCJtb2R1bG9zUGFkcmVcIjpbXSxcIm1vZHVsb3NIaWpvXCI6W10sXCJlbXByZXNhc01vZHVsb3NcIjpbXSxcInJvbGVzTW9kdWxvc1wiOltdLFwiYWxpYXNcIjpudWxsLFwiZXNQYWRyZVwiOnRydWV9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzdcIixcInBhcmVudFwiOlwidXN1YXJpb19tb2R1bG9fNlwiLFwidGV4dFwiOlwiVXN1YXJpb3NcIixcImljb25cIjpcImdseXBoaWNvbiBnbHlwaGljb24tbGlzdC1hbHRcIixcImNhcnBldGFSYWl6XCI6XCJwYXJhbWV0cml6YWNpb25cIixcIm5vbWJyZVwiOlwiVXN1YXJpb3NcIixcInVybFwiOlwiTGlzdGFyVXN1YXJpb3NcIixcIm1vZHVsb19pZFwiOjcsXCJwYXJlbnRfaWRcIjo2LFwib3BjaW9uZXNcIjpbXSxcInZhcmlhYmxlc1wiOltdLFwic3RhdGVcIjpcIkxpc3RhclVzdWFyaW9zXCIsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJub2RvX3ByaW5jaXBhbFwiOmZhbHNlLFwiZXN0YWRvXCI6ZmFsc2UsXCJpc1BhZHJlXCI6ZmFsc2UsXCJzd1JlcG9ydGVcIjpcIjBcIixcIm1vZHVsb3NQYWRyZVwiOltdLFwibW9kdWxvc0hpam9cIjpbXSxcImVtcHJlc2FzTW9kdWxvc1wiOltdLFwicm9sZXNNb2R1bG9zXCI6W10sXCJhbGlhc1wiOm51bGwsXCJlc1BhZHJlXCI6ZmFsc2V9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzE0XCIsXCJwYXJlbnRcIjpcInVzdWFyaW9fbW9kdWxvXzEzXCIsXCJ0ZXh0XCI6XCJHZXN0aW9uYXIgUGxhbmlsbGFzXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJjYXJwZXRhUmFpelwiOlwicGxhbmlsbGFzZGVzcGFjaG9cIixcIm5vbWJyZVwiOlwiR2VzdGlvbmFyIFBsYW5pbGxhc1wiLFwidXJsXCI6XCJHZXN0aW9uYXJQbGFuaWxsYXNcIixcIm1vZHVsb19pZFwiOjE0LFwicGFyZW50X2lkXCI6MTMsXCJvcGNpb25lc1wiOltdLFwidmFyaWFibGVzXCI6W10sXCJzdGF0ZVwiOlwiR2VzdGlvbmFyUGxhbmlsbGFzXCIsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJub2RvX3ByaW5jaXBhbFwiOmZhbHNlLFwiZXN0YWRvXCI6ZmFsc2UsXCJpc1BhZHJlXCI6ZmFsc2UsXCJzd1JlcG9ydGVcIjpcIjBcIixcIm1vZHVsb3NQYWRyZVwiOltdLFwibW9kdWxvc0hpam9cIjpbXSxcImVtcHJlc2FzTW9kdWxvc1wiOltdLFwicm9sZXNNb2R1bG9zXCI6W10sXCJhbGlhc1wiOm51bGwsXCJlc1BhZHJlXCI6ZmFsc2V9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzEzXCIsXCJwYXJlbnRcIjpcIiNcIixcInRleHRcIjpcIlBsYW5pbGxhcyBEZXNwYWNob1wiLFwiaWNvblwiOm51bGwsXCJjYXJwZXRhUmFpelwiOlwicGxhbmlsbGFzZGVzcGFjaG9cIixcIm5vbWJyZVwiOlwiUGxhbmlsbGFzIERlc3BhY2hvXCIsXCJ1cmxcIjpcIkdlc3Rpb25hclBsYW5pbGxhc1wiLFwibW9kdWxvX2lkXCI6MTMsXCJwYXJlbnRfaWRcIjpcIiNcIixcIm9wY2lvbmVzXCI6W10sXCJ2YXJpYWJsZXNcIjpbXSxcInN0YXRlXCI6XCJHZXN0aW9uYXJQbGFuaWxsYXNcIixcIm9ic2VydmFjaW9uXCI6XCJcIixcIm5vZG9fcHJpbmNpcGFsXCI6dHJ1ZSxcImVzdGFkb1wiOmZhbHNlLFwiaXNQYWRyZVwiOmZhbHNlLFwic3dSZXBvcnRlXCI6XCIwXCIsXCJtb2R1bG9zUGFkcmVcIjpbXSxcIm1vZHVsb3NIaWpvXCI6W10sXCJlbXByZXNhc01vZHVsb3NcIjpbXSxcInJvbGVzTW9kdWxvc1wiOltdLFwiYWxpYXNcIjpcInBsYW5pbGxhc19kZXNwYWNob1wiLFwiZXNQYWRyZVwiOnRydWV9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzI0XCIsXCJwYXJlbnRcIjpcInVzdWFyaW9fbW9kdWxvXzIyXCIsXCJ0ZXh0XCI6XCJSZWNlcGNpb24gTWVyY2FuY2lhXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJjYXJwZXRhUmFpelwiOlwib3JkZW5lc2NvbXByYVwiLFwibm9tYnJlXCI6XCJSZWNlcGNpb24gTWVyY2FuY2lhXCIsXCJ1cmxcIjpcIkxpc3RhclJlY2VwY2lvbmVzXCIsXCJtb2R1bG9faWRcIjoyNCxcInBhcmVudF9pZFwiOjIyLFwib3BjaW9uZXNcIjpbXSxcInZhcmlhYmxlc1wiOltdLFwic3RhdGVcIjpcIkxpc3RhclJlY2VwY2lvbmVzXCIsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJub2RvX3ByaW5jaXBhbFwiOmZhbHNlLFwiZXN0YWRvXCI6ZmFsc2UsXCJpc1BhZHJlXCI6ZmFsc2UsXCJzd1JlcG9ydGVcIjpcIjBcIixcIm1vZHVsb3NQYWRyZVwiOltdLFwibW9kdWxvc0hpam9cIjpbXSxcImVtcHJlc2FzTW9kdWxvc1wiOltdLFwicm9sZXNNb2R1bG9zXCI6W10sXCJhbGlhc1wiOm51bGwsXCJlc1BhZHJlXCI6ZmFsc2V9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzE3XCIsXCJwYXJlbnRcIjpcInVzdWFyaW9fbW9kdWxvXzFcIixcInRleHRcIjpcIk9wZXJhcmlvcyBCb2RlZ2FcIixcImljb25cIjpcImdseXBoaWNvbiBnbHlwaGljb24tbGlzdC1hbHRcIixcImNhcnBldGFSYWl6XCI6XCJwYXJhbWV0cml6YWNpb25cIixcIm5vbWJyZVwiOlwiT3BlcmFyaW9zIEJvZGVnYVwiLFwidXJsXCI6XCJPcGVyYXJpb3NCb2RlZ2FcIixcIm1vZHVsb19pZFwiOjE3LFwicGFyZW50X2lkXCI6MSxcIm9wY2lvbmVzXCI6W3tcImlkXCI6NyxcIm5vbWJyZVwiOlwiTW9kaWZpY2FyIG9yZGVuXCIsXCJtb2R1bG9faWRcIjoxNyxcIm9ic2VydmFjaW9uXCI6XCJcIixcImFsaWFzXCI6XCJzd19tb2RpZmljYXJfb3JkZW5cIixcImVzdGFkb1wiOnRydWUsXCJzZWxlY2Npb25hZG9cIjpmYWxzZSxcImVzdGFkb19vcGNpb25fcm9sXCI6ZmFsc2V9XSxcInZhcmlhYmxlc1wiOltdLFwic3RhdGVcIjpcIk9wZXJhcmlvc0JvZGVnYVwiLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwibm9kb19wcmluY2lwYWxcIjpmYWxzZSxcImVzdGFkb1wiOmZhbHNlLFwiaXNQYWRyZVwiOmZhbHNlLFwic3dSZXBvcnRlXCI6XCIwXCIsXCJtb2R1bG9zUGFkcmVcIjpbXSxcIm1vZHVsb3NIaWpvXCI6W10sXCJlbXByZXNhc01vZHVsb3NcIjpbXSxcInJvbGVzTW9kdWxvc1wiOltdLFwiYWxpYXNcIjpudWxsLFwiZXNQYWRyZVwiOmZhbHNlfSx7XCJwcmVmaWpvXCI6XCJ1c3VhcmlvX21vZHVsb19cIixcImlkXCI6XCJ1c3VhcmlvX21vZHVsb18xXCIsXCJwYXJlbnRcIjpcIiNcIixcInRleHRcIjpcIlBhcmFtZXRyaXphY2lvblwiLFwiaWNvblwiOm51bGwsXCJjYXJwZXRhUmFpelwiOlwicGFyYW1ldHJpemFjaW9uXCIsXCJub21icmVcIjpcIlBhcmFtZXRyaXphY2lvblwiLFwidXJsXCI6XCJBZG1pbmlzdHJhY2lvbk1vZHVsb3NcIixcIm1vZHVsb19pZFwiOjEsXCJwYXJlbnRfaWRcIjpcIiNcIixcIm9wY2lvbmVzXCI6W10sXCJ2YXJpYWJsZXNcIjpbXSxcInN0YXRlXCI6XCJBZG1pbmlzdHJhY2lvbk1vZHVsb3NcIixcIm9ic2VydmFjaW9uXCI6XCJcIixcIm5vZG9fcHJpbmNpcGFsXCI6dHJ1ZSxcImVzdGFkb1wiOmZhbHNlLFwiaXNQYWRyZVwiOmZhbHNlLFwic3dSZXBvcnRlXCI6XCIwXCIsXCJtb2R1bG9zUGFkcmVcIjpbXSxcIm1vZHVsb3NIaWpvXCI6W10sXCJlbXByZXNhc01vZHVsb3NcIjpbXSxcInJvbGVzTW9kdWxvc1wiOltdLFwiYWxpYXNcIjpudWxsLFwiZXNQYWRyZVwiOnRydWV9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzIyXCIsXCJwYXJlbnRcIjpcIiNcIixcInRleHRcIjpcIkNvbXByYXNcIixcImljb25cIjpudWxsLFwiY2FycGV0YVJhaXpcIjpcIm9yZGVuZXNjb21wcmFzXCIsXCJub21icmVcIjpcIkNvbXByYXNcIixcInVybFwiOlwiTGlzdGFyT3JkZW5lc1wiLFwibW9kdWxvX2lkXCI6MjIsXCJwYXJlbnRfaWRcIjpcIiNcIixcIm9wY2lvbmVzXCI6W10sXCJ2YXJpYWJsZXNcIjpbXSxcInN0YXRlXCI6XCJMaXN0YXJPcmRlbmVzXCIsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJub2RvX3ByaW5jaXBhbFwiOnRydWUsXCJlc3RhZG9cIjpmYWxzZSxcImlzUGFkcmVcIjpmYWxzZSxcInN3UmVwb3J0ZVwiOlwiMFwiLFwibW9kdWxvc1BhZHJlXCI6W10sXCJtb2R1bG9zSGlqb1wiOltdLFwiZW1wcmVzYXNNb2R1bG9zXCI6W10sXCJyb2xlc01vZHVsb3NcIjpbXSxcImFsaWFzXCI6XCJjb21wcmFzXCIsXCJlc1BhZHJlXCI6dHJ1ZX0se1wicHJlZmlqb1wiOlwidXN1YXJpb19tb2R1bG9fXCIsXCJpZFwiOlwidXN1YXJpb19tb2R1bG9fMTlcIixcInBhcmVudFwiOlwidXN1YXJpb19tb2R1bG9fMThcIixcInRleHRcIjpcIkNvbnN1bHRhciBFeGlzdGVuY2lhc1wiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwiY2FycGV0YVJhaXpcIjpcImthcmRleFwiLFwibm9tYnJlXCI6XCJDb25zdWx0YXIgRXhpc3RlbmNpYXNcIixcInVybFwiOlwiQ29uc3VsdGFyRXhpc3RlbmNpYXNcIixcIm1vZHVsb19pZFwiOjE5LFwicGFyZW50X2lkXCI6MTgsXCJvcGNpb25lc1wiOltdLFwidmFyaWFibGVzXCI6W10sXCJzdGF0ZVwiOlwiQ29uc3VsdGFyRXhpc3RlbmNpYXNcIixcIm9ic2VydmFjaW9uXCI6XCJcIixcIm5vZG9fcHJpbmNpcGFsXCI6ZmFsc2UsXCJlc3RhZG9cIjpmYWxzZSxcImlzUGFkcmVcIjpmYWxzZSxcInN3UmVwb3J0ZVwiOlwiMFwiLFwibW9kdWxvc1BhZHJlXCI6W10sXCJtb2R1bG9zSGlqb1wiOltdLFwiZW1wcmVzYXNNb2R1bG9zXCI6W10sXCJyb2xlc01vZHVsb3NcIjpbXSxcImFsaWFzXCI6bnVsbCxcImVzUGFkcmVcIjpmYWxzZX0se1wicHJlZmlqb1wiOlwidXN1YXJpb19tb2R1bG9fXCIsXCJpZFwiOlwidXN1YXJpb19tb2R1bG9fMjVcIixcInBhcmVudFwiOlwidXN1YXJpb19tb2R1bG9fOFwiLFwidGV4dFwiOlwiU2VwYXJhY2lvbiBQZWRpZG9zXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJjYXJwZXRhUmFpelwiOlwicGVkaWRvc1wiLFwibm9tYnJlXCI6XCJTZXBhcmFjaW9uIFBlZGlkb3NcIixcInVybFwiOlwiU2VwYXJhY2lvblBlZGlkb3NcIixcIm1vZHVsb19pZFwiOjI1LFwicGFyZW50X2lkXCI6OCxcIm9wY2lvbmVzXCI6W10sXCJ2YXJpYWJsZXNcIjpbXSxcInN0YXRlXCI6XCJTZXBhcmFjaW9uUGVkaWRvc1wiLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwibm9kb19wcmluY2lwYWxcIjpmYWxzZSxcImVzdGFkb1wiOmZhbHNlLFwiaXNQYWRyZVwiOmZhbHNlLFwic3dSZXBvcnRlXCI6XCIwXCIsXCJtb2R1bG9zUGFkcmVcIjpbXSxcIm1vZHVsb3NIaWpvXCI6W10sXCJlbXByZXNhc01vZHVsb3NcIjpbXSxcInJvbGVzTW9kdWxvc1wiOltdLFwiYWxpYXNcIjpudWxsLFwiZXNQYWRyZVwiOmZhbHNlfSx7XCJwcmVmaWpvXCI6XCJ1c3VhcmlvX21vZHVsb19cIixcImlkXCI6XCJ1c3VhcmlvX21vZHVsb18yM1wiLFwicGFyZW50XCI6XCJ1c3VhcmlvX21vZHVsb18yMlwiLFwidGV4dFwiOlwiT3JkZW5lcyBkZSBDb21wcmFzXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJjYXJwZXRhUmFpelwiOlwib3JkZW5lc2NvbXByYVwiLFwibm9tYnJlXCI6XCJPcmRlbmVzIGRlIENvbXByYXNcIixcInVybFwiOlwiTGlzdGFyT3JkZW5lc1wiLFwibW9kdWxvX2lkXCI6MjMsXCJwYXJlbnRfaWRcIjoyMixcIm9wY2lvbmVzXCI6W3tcImlkXCI6MjQsXCJub21icmVcIjpcIk1vZGlmaWNhciBvcmRlblwiLFwibW9kdWxvX2lkXCI6MjMsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJhbGlhc1wiOlwic3dfbW9kaWZpY2FyX29yZGVuXCIsXCJlc3RhZG9cIjp0cnVlLFwic2VsZWNjaW9uYWRvXCI6ZmFsc2UsXCJlc3RhZG9fb3BjaW9uX3JvbFwiOnRydWV9LHtcImlkXCI6MjUsXCJub21icmVcIjpcIkJsb3F1ZWFyIE9yZGVuXCIsXCJtb2R1bG9faWRcIjoyMyxcIm9ic2VydmFjaW9uXCI6XCJcIixcImFsaWFzXCI6XCJzd19ibG9xdWVhcl9vcmRlblwiLFwiZXN0YWRvXCI6dHJ1ZSxcInNlbGVjY2lvbmFkb1wiOmZhbHNlLFwiZXN0YWRvX29wY2lvbl9yb2xcIjp0cnVlfSx7XCJpZFwiOjI2LFwibm9tYnJlXCI6XCJTdWJpciBvcmRlbmVzIG1hc2l2YXNcIixcIm1vZHVsb19pZFwiOjIzLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwiYWxpYXNcIjpcInN3X3N1YmlyX29yZGVuZXNfbWFzaXZhc1wiLFwiZXN0YWRvXCI6dHJ1ZSxcInNlbGVjY2lvbmFkb1wiOmZhbHNlLFwiZXN0YWRvX29wY2lvbl9yb2xcIjp0cnVlfV0sXCJ2YXJpYWJsZXNcIjpbXSxcInN0YXRlXCI6XCJMaXN0YXJPcmRlbmVzXCIsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJub2RvX3ByaW5jaXBhbFwiOmZhbHNlLFwiZXN0YWRvXCI6ZmFsc2UsXCJpc1BhZHJlXCI6ZmFsc2UsXCJzd1JlcG9ydGVcIjpcIjBcIixcIm1vZHVsb3NQYWRyZVwiOltdLFwibW9kdWxvc0hpam9cIjpbXSxcImVtcHJlc2FzTW9kdWxvc1wiOltdLFwicm9sZXNNb2R1bG9zXCI6W10sXCJhbGlhc1wiOlwib3JkZW5lc19kZV9jb21wcmFzXCIsXCJlc1BhZHJlXCI6ZmFsc2V9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzMxXCIsXCJwYXJlbnRcIjpcInVzdWFyaW9fbW9kdWxvXzMwXCIsXCJ0ZXh0XCI6XCJEciBBcmlhc1wiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwiY2FycGV0YVJhaXpcIjpcInJlcG9ydGVzXCIsXCJub21icmVcIjpcIkRyIEFyaWFzXCIsXCJ1cmxcIjpcIkRyQXJpYXNcIixcIm1vZHVsb19pZFwiOjMxLFwicGFyZW50X2lkXCI6MzAsXCJvcGNpb25lc1wiOltdLFwidmFyaWFibGVzXCI6W10sXCJzdGF0ZVwiOlwiRHJBcmlhc1wiLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwibm9kb19wcmluY2lwYWxcIjpmYWxzZSxcImVzdGFkb1wiOmZhbHNlLFwiaXNQYWRyZVwiOmZhbHNlLFwic3dSZXBvcnRlXCI6XCIwXCIsXCJtb2R1bG9zUGFkcmVcIjpbXSxcIm1vZHVsb3NIaWpvXCI6W10sXCJlbXByZXNhc01vZHVsb3NcIjpbXSxcInJvbGVzTW9kdWxvc1wiOltdLFwiYWxpYXNcIjpcImRyX2FyaWFzXCIsXCJlc1BhZHJlXCI6ZmFsc2V9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzIwXCIsXCJwYXJlbnRcIjpcInVzdWFyaW9fbW9kdWxvXzE4XCIsXCJ0ZXh0XCI6XCJNb3ZpbWllbnRvc1wiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwiY2FycGV0YVJhaXpcIjpcImthcmRleFwiLFwibm9tYnJlXCI6XCJNb3ZpbWllbnRvc1wiLFwidXJsXCI6XCJMaXN0YXJQcm9kdWN0b3NcIixcIm1vZHVsb19pZFwiOjIwLFwicGFyZW50X2lkXCI6MTgsXCJvcGNpb25lc1wiOlt7XCJpZFwiOjgsXCJub21icmVcIjpcIlZlciBDb3N0b1wiLFwibW9kdWxvX2lkXCI6MjAsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJhbGlhc1wiOlwic3dfdmVyX2Nvc3RvXCIsXCJlc3RhZG9cIjp0cnVlLFwic2VsZWNjaW9uYWRvXCI6ZmFsc2UsXCJlc3RhZG9fb3BjaW9uX3JvbFwiOnRydWV9LHtcImlkXCI6OSxcIm5vbWJyZVwiOlwiVmVyIENvc3RvIFVsdGltYSBDb21wcmFcIixcIm1vZHVsb19pZFwiOjIwLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwiYWxpYXNcIjpcInN3X2Nvc3RvX3VsdGltYV9jb21wcmFcIixcImVzdGFkb1wiOnRydWUsXCJzZWxlY2Npb25hZG9cIjpmYWxzZSxcImVzdGFkb19vcGNpb25fcm9sXCI6dHJ1ZX0se1wiaWRcIjoxMCxcIm5vbWJyZVwiOlwiQ29zdG8gUG9ydmVlZG9yXCIsXCJtb2R1bG9faWRcIjoyMCxcIm9ic2VydmFjaW9uXCI6XCJcIixcImFsaWFzXCI6XCJzd19jcFwiLFwiZXN0YWRvXCI6dHJ1ZSxcInNlbGVjY2lvbmFkb1wiOmZhbHNlLFwiZXN0YWRvX29wY2lvbl9yb2xcIjp0cnVlfSx7XCJpZFwiOjI4LFwibm9tYnJlXCI6XCJNb2RpZmljYXIgZXhpc3RlbmNpYXNcIixcIm1vZHVsb19pZFwiOjIwLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwiYWxpYXNcIjpcInN3X21vZGlmaWNhcl9leGlzdGVuY2lhc1wiLFwiZXN0YWRvXCI6dHJ1ZSxcInNlbGVjY2lvbmFkb1wiOmZhbHNlLFwiZXN0YWRvX29wY2lvbl9yb2xcIjp0cnVlfV0sXCJ2YXJpYWJsZXNcIjpbXSxcInN0YXRlXCI6XCJMaXN0YXJQcm9kdWN0b3NcIixcIm9ic2VydmFjaW9uXCI6XCJcIixcIm5vZG9fcHJpbmNpcGFsXCI6ZmFsc2UsXCJlc3RhZG9cIjpmYWxzZSxcImlzUGFkcmVcIjpmYWxzZSxcInN3UmVwb3J0ZVwiOlwiMFwiLFwibW9kdWxvc1BhZHJlXCI6W10sXCJtb2R1bG9zSGlqb1wiOltdLFwiZW1wcmVzYXNNb2R1bG9zXCI6W10sXCJyb2xlc01vZHVsb3NcIjpbXSxcImFsaWFzXCI6bnVsbCxcImVzUGFkcmVcIjpmYWxzZX0se1wicHJlZmlqb1wiOlwidXN1YXJpb19tb2R1bG9fXCIsXCJpZFwiOlwidXN1YXJpb19tb2R1bG9fMzNcIixcInBhcmVudFwiOlwidXN1YXJpb19tb2R1bG9fMzJcIixcInRleHRcIjpcIkRpc3BlbnNhciBGb3JtdWxhc1wiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwiY2FycGV0YVJhaXpcIjpcImRpc3BlbnNhY2lvbkhjXCIsXCJub21icmVcIjpcIkRpc3BlbnNhciBGb3JtdWxhc1wiLFwidXJsXCI6XCJEaXNwZW5zYWNpb25IY1wiLFwibW9kdWxvX2lkXCI6MzMsXCJwYXJlbnRfaWRcIjozMixcIm9wY2lvbmVzXCI6W3tcImlkXCI6MzYsXCJub21icmVcIjpcIlN3QUp1c3RhckVudHJlZ2FGb3JtdWxhXCIsXCJtb2R1bG9faWRcIjozMyxcIm9ic2VydmFjaW9uXCI6XCJcIixcImFsaWFzXCI6XCJzd19hanVzdGFyX2VudHJlZ2FfZm9ybXVsYVwiLFwiZXN0YWRvXCI6dHJ1ZSxcInNlbGVjY2lvbmFkb1wiOmZhbHNlLFwiZXN0YWRvX29wY2lvbl9yb2xcIjp0cnVlfSx7XCJpZFwiOjM3LFwibm9tYnJlXCI6XCJTd1ByaXZpbGVnaW9zQXV0b3JpemFyQ29uZnJvbnRhZG9cIixcIm1vZHVsb19pZFwiOjMzLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwiYWxpYXNcIjpcInN3X3ByaXZpbGVnaW9fYXV0b3JpemFyX2NvbmZyb250YWRvXCIsXCJlc3RhZG9cIjp0cnVlLFwic2VsZWNjaW9uYWRvXCI6ZmFsc2UsXCJlc3RhZG9fb3BjaW9uX3JvbFwiOnRydWV9LHtcImlkXCI6NDMsXCJub21icmVcIjpcIlN3RGV2b2x1Y2lvbkRlc3BhY2hhZG9cIixcIm1vZHVsb19pZFwiOjMzLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwiYWxpYXNcIjpcInN3X2Rldm9sdWNpb25fZGVzcGFjaGFkb1wiLFwiZXN0YWRvXCI6dHJ1ZSxcInNlbGVjY2lvbmFkb1wiOmZhbHNlLFwiZXN0YWRvX29wY2lvbl9yb2xcIjp0cnVlfSx7XCJpZFwiOjQ0LFwibm9tYnJlXCI6XCJTd0NhbWJpb0NvZGlnb1BlbmRpZW50ZVwiLFwibW9kdWxvX2lkXCI6MzMsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJhbGlhc1wiOlwic3dfY2FtYmlvX2NvZGlnb19wZW5kaWVudGVcIixcImVzdGFkb1wiOnRydWUsXCJzZWxlY2Npb25hZG9cIjpmYWxzZSxcImVzdGFkb19vcGNpb25fcm9sXCI6dHJ1ZX1dLFwidmFyaWFibGVzXCI6W3tcImlkXCI6MixcIm5vbWJyZVwiOlwiVHJhbnNjdXJzb0RpYXNQZXJtaXRpckRldm9sdWNpb25cIixcInZhbG9yXCI6XCIxXCIsXCJvYnNlcnZhY2lvblwiOlwiUGVybWl0ZSBpbmRpY2FyIGN1YW50b3MgZMOtYXMgcG9kcsOhbiB0cmFuc2N1cnJpciBjb21vIG3DoXhpbW8gYSBwYXJ0aXIgZGUgbGEgZmVjaGEgZGUgZW50cmVnYSBkZSB1bmEgZm9ybXVsYSwgcGFyYSBwZXJtaXRpciBkZXZvbHVjaW9uZXMgeSBjYW1iaW9zIHNvYnJlIGxhIG1pc21hLlwiLFwiZXN0YWRvXCI6dHJ1ZX1dLFwic3RhdGVcIjpcIkRpc3BlbnNhY2lvbkhjXCIsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJub2RvX3ByaW5jaXBhbFwiOmZhbHNlLFwiZXN0YWRvXCI6ZmFsc2UsXCJpc1BhZHJlXCI6ZmFsc2UsXCJzd1JlcG9ydGVcIjpcIjBcIixcIm1vZHVsb3NQYWRyZVwiOltdLFwibW9kdWxvc0hpam9cIjpbXSxcImVtcHJlc2FzTW9kdWxvc1wiOltdLFwicm9sZXNNb2R1bG9zXCI6W10sXCJhbGlhc1wiOlwiZGlzcGVuc2FyX2Zvcm11bGFzXCIsXCJlc1BhZHJlXCI6ZmFsc2V9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzI4XCIsXCJwYXJlbnRcIjpcIiNcIixcInRleHRcIjpcIkF1dG9yaXphY2lvbmVzXCIsXCJpY29uXCI6bnVsbCxcImNhcnBldGFSYWl6XCI6XCJhdXRvcml6YWNpb25lc1wiLFwibm9tYnJlXCI6XCJBdXRvcml6YWNpb25lc1wiLFwidXJsXCI6XCJBdXRvcml6YWNpb25lc1Byb2R1Y3Rvc1wiLFwibW9kdWxvX2lkXCI6MjgsXCJwYXJlbnRfaWRcIjpcIiNcIixcIm9wY2lvbmVzXCI6W10sXCJ2YXJpYWJsZXNcIjpbXSxcInN0YXRlXCI6XCJBdXRvcml6YWNpb25lc1Byb2R1Y3Rvc1wiLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwibm9kb19wcmluY2lwYWxcIjp0cnVlLFwiZXN0YWRvXCI6ZmFsc2UsXCJpc1BhZHJlXCI6ZmFsc2UsXCJzd1JlcG9ydGVcIjpcIjBcIixcIm1vZHVsb3NQYWRyZVwiOltdLFwibW9kdWxvc0hpam9cIjpbXSxcImVtcHJlc2FzTW9kdWxvc1wiOltdLFwicm9sZXNNb2R1bG9zXCI6W10sXCJhbGlhc1wiOlwiYXV0b3JpemFjaW9uZXNcIixcImVzUGFkcmVcIjp0cnVlfSx7XCJwcmVmaWpvXCI6XCJ1c3VhcmlvX21vZHVsb19cIixcImlkXCI6XCJ1c3VhcmlvX21vZHVsb18yOVwiLFwicGFyZW50XCI6XCJ1c3VhcmlvX21vZHVsb18yOFwiLFwidGV4dFwiOlwiUHJvZHVjdG9zIEVuIFBlZGlkb3NcIixcImljb25cIjpcImdseXBoaWNvbiBnbHlwaGljb24tbGlzdC1hbHRcIixcImNhcnBldGFSYWl6XCI6XCJhdXRvcml6YWNpb25lc1wiLFwibm9tYnJlXCI6XCJQcm9kdWN0b3MgRW4gUGVkaWRvc1wiLFwidXJsXCI6XCJBdXRvcml6YWNpb25lc1Byb2R1Y3Rvc1wiLFwibW9kdWxvX2lkXCI6MjksXCJwYXJlbnRfaWRcIjoyOCxcIm9wY2lvbmVzXCI6W3tcImlkXCI6MzEsXCJub21icmVcIjpcIkNhbWJpYXIgRXN0YWRvXCIsXCJtb2R1bG9faWRcIjoyOSxcIm9ic2VydmFjaW9uXCI6XCJcIixcImFsaWFzXCI6XCJzd19jYW1iaWFyX2VzdGFkb1wiLFwiZXN0YWRvXCI6dHJ1ZSxcInNlbGVjY2lvbmFkb1wiOmZhbHNlLFwiZXN0YWRvX29wY2lvbl9yb2xcIjp0cnVlfSx7XCJpZFwiOjMyLFwibm9tYnJlXCI6XCJWZXIgbm90aWZpY2FjaW9uZXNcIixcIm1vZHVsb19pZFwiOjI5LFwib2JzZXJ2YWNpb25cIjpcIlwiLFwiYWxpYXNcIjpcInN3X3Zlcl9ub3RpZmljYWNpb25lc1wiLFwiZXN0YWRvXCI6dHJ1ZSxcInNlbGVjY2lvbmFkb1wiOmZhbHNlLFwiZXN0YWRvX29wY2lvbl9yb2xcIjp0cnVlfV0sXCJ2YXJpYWJsZXNcIjpbXSxcInN0YXRlXCI6XCJBdXRvcml6YWNpb25lc1Byb2R1Y3Rvc1wiLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwibm9kb19wcmluY2lwYWxcIjpmYWxzZSxcImVzdGFkb1wiOmZhbHNlLFwiaXNQYWRyZVwiOmZhbHNlLFwic3dSZXBvcnRlXCI6XCIwXCIsXCJtb2R1bG9zUGFkcmVcIjpbXSxcIm1vZHVsb3NIaWpvXCI6W10sXCJlbXByZXNhc01vZHVsb3NcIjpbXSxcInJvbGVzTW9kdWxvc1wiOltdLFwiYWxpYXNcIjpcInByb2R1Y3Rvc19lbl9wZWRpZG9zXCIsXCJlc1BhZHJlXCI6ZmFsc2V9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzlcIixcInBhcmVudFwiOlwidXN1YXJpb19tb2R1bG9fOFwiLFwidGV4dFwiOlwiQXNpZ25hY2lvbiBQZWRpZG9zXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJjYXJwZXRhUmFpelwiOlwicGVkaWRvc1wiLFwibm9tYnJlXCI6XCJBc2lnbmFjaW9uIFBlZGlkb3NcIixcInVybFwiOlwiQXNpZ25hclBlZGlkb3NcIixcIm1vZHVsb19pZFwiOjksXCJwYXJlbnRfaWRcIjo4LFwib3BjaW9uZXNcIjpbe1wiaWRcIjo0MCxcIm5vbWJyZVwiOlwiUGVybWlzbyBlc3RhZG8gYXNpZ25hY2lvblwiLFwibW9kdWxvX2lkXCI6OSxcIm9ic2VydmFjaW9uXCI6XCJcIixcImFsaWFzXCI6XCJzd19wZXJtaXNvX2NhbWJpYXJfZXN0YWRvX2FzaWduYWNpb25cIixcImVzdGFkb1wiOnRydWUsXCJzZWxlY2Npb25hZG9cIjpmYWxzZSxcImVzdGFkb19vcGNpb25fcm9sXCI6dHJ1ZX1dLFwidmFyaWFibGVzXCI6W10sXCJzdGF0ZVwiOlwiQXNpZ25hclBlZGlkb3NcIixcIm9ic2VydmFjaW9uXCI6XCJcIixcIm5vZG9fcHJpbmNpcGFsXCI6ZmFsc2UsXCJlc3RhZG9cIjpmYWxzZSxcImlzUGFkcmVcIjpmYWxzZSxcInN3UmVwb3J0ZVwiOlwiMFwiLFwibW9kdWxvc1BhZHJlXCI6W10sXCJtb2R1bG9zSGlqb1wiOltdLFwiZW1wcmVzYXNNb2R1bG9zXCI6W10sXCJyb2xlc01vZHVsb3NcIjpbXSxcImFsaWFzXCI6bnVsbCxcImVzUGFkcmVcIjpmYWxzZX0se1wicHJlZmlqb1wiOlwidXN1YXJpb19tb2R1bG9fXCIsXCJpZFwiOlwidXN1YXJpb19tb2R1bG9fNjhcIixcInBhcmVudFwiOlwidXN1YXJpb19tb2R1bG9fMzBcIixcInRleHRcIjpcIlNpc21lZFwiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwiY2FycGV0YVJhaXpcIjpcInJlcG9ydGVzXCIsXCJub21icmVcIjpcIlNpc21lZFwiLFwidXJsXCI6XCJTaXNtZWRcIixcIm1vZHVsb19pZFwiOjY4LFwicGFyZW50X2lkXCI6MzAsXCJvcGNpb25lc1wiOltdLFwidmFyaWFibGVzXCI6W10sXCJzdGF0ZVwiOlwiU2lzbWVkXCIsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJub2RvX3ByaW5jaXBhbFwiOmZhbHNlLFwiZXN0YWRvXCI6ZmFsc2UsXCJpc1BhZHJlXCI6ZmFsc2UsXCJzd1JlcG9ydGVcIjpcIjBcIixcIm1vZHVsb3NQYWRyZVwiOltdLFwibW9kdWxvc0hpam9cIjpbXSxcImVtcHJlc2FzTW9kdWxvc1wiOltdLFwicm9sZXNNb2R1bG9zXCI6W10sXCJhbGlhc1wiOlwic2lzbWVkXCIsXCJlc1BhZHJlXCI6ZmFsc2V9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzM2XCIsXCJwYXJlbnRcIjpcInVzdWFyaW9fbW9kdWxvXzE4XCIsXCJ0ZXh0XCI6XCJIb21vbG9nYWNpb24gcHJvZHVjdG9zXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJjYXJwZXRhUmFpelwiOlwia2FyZGV4XCIsXCJub21icmVcIjpcIkhvbW9sb2dhY2lvbiBwcm9kdWN0b3NcIixcInVybFwiOlwiSG9tb2xvZ2FjaW9uUHJvZHVjdG9zXCIsXCJtb2R1bG9faWRcIjozNixcInBhcmVudF9pZFwiOjE4LFwib3BjaW9uZXNcIjpbXSxcInZhcmlhYmxlc1wiOltdLFwic3RhdGVcIjpcIkhvbW9sb2dhY2lvblByb2R1Y3Rvc1wiLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwibm9kb19wcmluY2lwYWxcIjpmYWxzZSxcImVzdGFkb1wiOmZhbHNlLFwiaXNQYWRyZVwiOmZhbHNlLFwic3dSZXBvcnRlXCI6XCIwXCIsXCJtb2R1bG9zUGFkcmVcIjpbXSxcIm1vZHVsb3NIaWpvXCI6W10sXCJlbXByZXNhc01vZHVsb3NcIjpbXSxcInJvbGVzTW9kdWxvc1wiOltdLFwiYWxpYXNcIjpcImhvbW9sb2dhY2lvbl9wcm9kdWN0b3NcIixcImVzUGFkcmVcIjpmYWxzZX0se1wicHJlZmlqb1wiOlwidXN1YXJpb19tb2R1bG9fXCIsXCJpZFwiOlwidXN1YXJpb19tb2R1bG9fMThcIixcInBhcmVudFwiOlwiI1wiLFwidGV4dFwiOlwiS2FyZGV4XCIsXCJpY29uXCI6bnVsbCxcImNhcnBldGFSYWl6XCI6XCJrYXJkZXhcIixcIm5vbWJyZVwiOlwiS2FyZGV4XCIsXCJ1cmxcIjpcIkxpc3RhclByb2R1Y3Rvc1wiLFwibW9kdWxvX2lkXCI6MTgsXCJwYXJlbnRfaWRcIjpcIiNcIixcIm9wY2lvbmVzXCI6W10sXCJ2YXJpYWJsZXNcIjpbXSxcInN0YXRlXCI6XCJMaXN0YXJQcm9kdWN0b3NcIixcIm9ic2VydmFjaW9uXCI6XCJcIixcIm5vZG9fcHJpbmNpcGFsXCI6dHJ1ZSxcImVzdGFkb1wiOmZhbHNlLFwiaXNQYWRyZVwiOmZhbHNlLFwic3dSZXBvcnRlXCI6XCIwXCIsXCJtb2R1bG9zUGFkcmVcIjpbXSxcIm1vZHVsb3NIaWpvXCI6W10sXCJlbXByZXNhc01vZHVsb3NcIjpbXSxcInJvbGVzTW9kdWxvc1wiOltdLFwiYWxpYXNcIjpudWxsLFwiZXNQYWRyZVwiOnRydWV9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzUzXCIsXCJwYXJlbnRcIjpcInVzdWFyaW9fbW9kdWxvXzMwXCIsXCJ0ZXh0XCI6XCJSb3RhY2lvbmVzXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJjYXJwZXRhUmFpelwiOlwicmVwb3J0ZXNcIixcIm5vbWJyZVwiOlwiUm90YWNpb25lc1wiLFwidXJsXCI6XCJSb3RhY2lvbmVzXCIsXCJtb2R1bG9faWRcIjo1MyxcInBhcmVudF9pZFwiOjMwLFwib3BjaW9uZXNcIjpbXSxcInZhcmlhYmxlc1wiOltdLFwic3RhdGVcIjpcIlJvdGFjaW9uZXNcIixcIm9ic2VydmFjaW9uXCI6XCJcIixcIm5vZG9fcHJpbmNpcGFsXCI6ZmFsc2UsXCJlc3RhZG9cIjpmYWxzZSxcImlzUGFkcmVcIjpmYWxzZSxcInN3UmVwb3J0ZVwiOlwiMFwiLFwibW9kdWxvc1BhZHJlXCI6W10sXCJtb2R1bG9zSGlqb1wiOltdLFwiZW1wcmVzYXNNb2R1bG9zXCI6W10sXCJyb2xlc01vZHVsb3NcIjpbXSxcImFsaWFzXCI6XCJyb3RhY2lvbmVzXCIsXCJlc1BhZHJlXCI6ZmFsc2V9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzM3XCIsXCJwYXJlbnRcIjpcIiNcIixcInRleHRcIjpcIlR1dG9yaWFsZXNcIixcImljb25cIjpudWxsLFwiY2FycGV0YVJhaXpcIjpcInR1dG9yaWFsZXNcIixcIm5vbWJyZVwiOlwiVHV0b3JpYWxlc1wiLFwidXJsXCI6XCJUdXRvcmlhbGVzXCIsXCJtb2R1bG9faWRcIjozNyxcInBhcmVudF9pZFwiOlwiI1wiLFwib3BjaW9uZXNcIjpbXSxcInZhcmlhYmxlc1wiOltdLFwic3RhdGVcIjpcIlR1dG9yaWFsZXNcIixcIm9ic2VydmFjaW9uXCI6XCJcIixcIm5vZG9fcHJpbmNpcGFsXCI6dHJ1ZSxcImVzdGFkb1wiOmZhbHNlLFwiaXNQYWRyZVwiOmZhbHNlLFwic3dSZXBvcnRlXCI6XCIwXCIsXCJtb2R1bG9zUGFkcmVcIjpbXSxcIm1vZHVsb3NIaWpvXCI6W10sXCJlbXByZXNhc01vZHVsb3NcIjpbXSxcInJvbGVzTW9kdWxvc1wiOltdLFwiYWxpYXNcIjpcInR1dG9yaWFsZXNcIixcImVzUGFkcmVcIjp0cnVlfSx7XCJwcmVmaWpvXCI6XCJ1c3VhcmlvX21vZHVsb19cIixcImlkXCI6XCJ1c3VhcmlvX21vZHVsb18zOFwiLFwicGFyZW50XCI6XCJ1c3VhcmlvX21vZHVsb18zN1wiLFwidGV4dFwiOlwiVmlkZW9UdXRvcmlhbGVzXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJjYXJwZXRhUmFpelwiOlwidHV0b3JpYWxlc1wiLFwibm9tYnJlXCI6XCJWaWRlb1R1dG9yaWFsZXNcIixcInVybFwiOlwiVHV0b3JpYWxlc1wiLFwibW9kdWxvX2lkXCI6MzgsXCJwYXJlbnRfaWRcIjozNyxcIm9wY2lvbmVzXCI6W3tcImlkXCI6MzgsXCJub21icmVcIjpcIkNyZWFyIHR1dG9yaWFsXCIsXCJtb2R1bG9faWRcIjozOCxcIm9ic2VydmFjaW9uXCI6XCJcIixcImFsaWFzXCI6XCJzd19jcmVhcl90dXRvcmlhbFwiLFwiZXN0YWRvXCI6dHJ1ZSxcInNlbGVjY2lvbmFkb1wiOmZhbHNlLFwiZXN0YWRvX29wY2lvbl9yb2xcIjp0cnVlfV0sXCJ2YXJpYWJsZXNcIjpbXSxcInN0YXRlXCI6XCJUdXRvcmlhbGVzXCIsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJub2RvX3ByaW5jaXBhbFwiOmZhbHNlLFwiZXN0YWRvXCI6ZmFsc2UsXCJpc1BhZHJlXCI6ZmFsc2UsXCJzd1JlcG9ydGVcIjpcIjBcIixcIm1vZHVsb3NQYWRyZVwiOltdLFwibW9kdWxvc0hpam9cIjpbXSxcImVtcHJlc2FzTW9kdWxvc1wiOltdLFwicm9sZXNNb2R1bG9zXCI6W10sXCJhbGlhc1wiOlwidmlkZW90dXRvcmlhbGVzXCIsXCJlc1BhZHJlXCI6ZmFsc2V9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzQwXCIsXCJwYXJlbnRcIjpcInVzdWFyaW9fbW9kdWxvXzM5XCIsXCJ0ZXh0XCI6XCJEb2N1bWVudG9zIGRlIGJvZGVnYVwiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1maWxlXCIsXCJjYXJwZXRhUmFpelwiOlwiZG9jdW1lbnRvc2JvZGVnYXNcIixcIm5vbWJyZVwiOlwiRG9jdW1lbnRvcyBkZSBib2RlZ2FcIixcInVybFwiOlwiRG9jdW1lbnRvc0JvZGVnYXNcIixcIm1vZHVsb19pZFwiOjQwLFwicGFyZW50X2lkXCI6MzksXCJvcGNpb25lc1wiOltdLFwidmFyaWFibGVzXCI6W10sXCJzdGF0ZVwiOlwiRG9jdW1lbnRvc0JvZGVnYXNcIixcIm9ic2VydmFjaW9uXCI6XCJcIixcIm5vZG9fcHJpbmNpcGFsXCI6ZmFsc2UsXCJlc3RhZG9cIjpmYWxzZSxcImlzUGFkcmVcIjpmYWxzZSxcInN3UmVwb3J0ZVwiOlwiMFwiLFwibW9kdWxvc1BhZHJlXCI6W10sXCJtb2R1bG9zSGlqb1wiOltdLFwiZW1wcmVzYXNNb2R1bG9zXCI6W10sXCJyb2xlc01vZHVsb3NcIjpbXSxcImFsaWFzXCI6XCJkb2N1bWVudG9zX2RlX2JvZGVnYVwiLFwiZXNQYWRyZVwiOmZhbHNlfSx7XCJwcmVmaWpvXCI6XCJ1c3VhcmlvX21vZHVsb19cIixcImlkXCI6XCJ1c3VhcmlvX21vZHVsb18zOVwiLFwicGFyZW50XCI6XCIjXCIsXCJ0ZXh0XCI6XCJCb2RlZ2FzXCIsXCJpY29uXCI6bnVsbCxcImNhcnBldGFSYWl6XCI6XCJkb2N1bWVudG9zYm9kZWdhc1wiLFwibm9tYnJlXCI6XCJCb2RlZ2FzXCIsXCJ1cmxcIjpcIkRvY3VtZW50b3NCb2RlZ2FzXCIsXCJtb2R1bG9faWRcIjozOSxcInBhcmVudF9pZFwiOlwiI1wiLFwib3BjaW9uZXNcIjpbXSxcInZhcmlhYmxlc1wiOltdLFwic3RhdGVcIjpcIkRvY3VtZW50b3NCb2RlZ2FzXCIsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJub2RvX3ByaW5jaXBhbFwiOnRydWUsXCJlc3RhZG9cIjpmYWxzZSxcImlzUGFkcmVcIjpmYWxzZSxcInN3UmVwb3J0ZVwiOlwiMFwiLFwibW9kdWxvc1BhZHJlXCI6W10sXCJtb2R1bG9zSGlqb1wiOltdLFwiZW1wcmVzYXNNb2R1bG9zXCI6W10sXCJyb2xlc01vZHVsb3NcIjpbXSxcImFsaWFzXCI6XCJib2RlZ2FzXCIsXCJlc1BhZHJlXCI6dHJ1ZX0se1wicHJlZmlqb1wiOlwidXN1YXJpb19tb2R1bG9fXCIsXCJpZFwiOlwidXN1YXJpb19tb2R1bG9fNDNcIixcInBhcmVudFwiOlwidXN1YXJpb19tb2R1bG9fNDFcIixcInRleHRcIjpcIkNsaWVudGVzXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJjYXJwZXRhUmFpelwiOlwiRmFjdHVyYWNpb25EZXNwYWNob3NcIixcIm5vbWJyZVwiOlwiQ2xpZW50ZXNcIixcInVybFwiOlwiRGVzcGFjaG9cIixcIm1vZHVsb19pZFwiOjQzLFwicGFyZW50X2lkXCI6NDEsXCJvcGNpb25lc1wiOltdLFwidmFyaWFibGVzXCI6W10sXCJzdGF0ZVwiOlwiRGVzcGFjaG9cIixcIm9ic2VydmFjaW9uXCI6XCJcIixcIm5vZG9fcHJpbmNpcGFsXCI6ZmFsc2UsXCJlc3RhZG9cIjpmYWxzZSxcImlzUGFkcmVcIjpmYWxzZSxcInN3UmVwb3J0ZVwiOlwiMFwiLFwibW9kdWxvc1BhZHJlXCI6W10sXCJtb2R1bG9zSGlqb1wiOltdLFwiZW1wcmVzYXNNb2R1bG9zXCI6W10sXCJyb2xlc01vZHVsb3NcIjpbXSxcImFsaWFzXCI6XCJjbGllbnRlc1wiLFwiZXNQYWRyZVwiOmZhbHNlfSx7XCJwcmVmaWpvXCI6XCJ1c3VhcmlvX21vZHVsb19cIixcImlkXCI6XCJ1c3VhcmlvX21vZHVsb180NFwiLFwicGFyZW50XCI6XCJ1c3VhcmlvX21vZHVsb180MVwiLFwidGV4dFwiOlwiUHJvdmVlZG9yZXNcIixcImljb25cIjpcImdseXBoaWNvbiBnbHlwaGljb24tbGlzdC1hbHRcIixcImNhcnBldGFSYWl6XCI6XCJGYWN0dXJhY2lvbkRlc3BhY2hvc1wiLFwibm9tYnJlXCI6XCJQcm92ZWVkb3Jlc1wiLFwidXJsXCI6XCJGYWN0dXJhY2lvblByb3ZlZWRvcmVzXCIsXCJtb2R1bG9faWRcIjo0NCxcInBhcmVudF9pZFwiOjQxLFwib3BjaW9uZXNcIjpbXSxcInZhcmlhYmxlc1wiOltdLFwic3RhdGVcIjpcIkZhY3R1cmFjaW9uUHJvdmVlZG9yZXNcIixcIm9ic2VydmFjaW9uXCI6XCJcIixcIm5vZG9fcHJpbmNpcGFsXCI6ZmFsc2UsXCJlc3RhZG9cIjpmYWxzZSxcImlzUGFkcmVcIjpmYWxzZSxcInN3UmVwb3J0ZVwiOlwiMFwiLFwibW9kdWxvc1BhZHJlXCI6W10sXCJtb2R1bG9zSGlqb1wiOltdLFwiZW1wcmVzYXNNb2R1bG9zXCI6W10sXCJyb2xlc01vZHVsb3NcIjpbXSxcImFsaWFzXCI6XCJwcm92ZWVkb3Jlc1wiLFwiZXNQYWRyZVwiOmZhbHNlfSx7XCJwcmVmaWpvXCI6XCJ1c3VhcmlvX21vZHVsb19cIixcImlkXCI6XCJ1c3VhcmlvX21vZHVsb18xMFwiLFwicGFyZW50XCI6XCJ1c3VhcmlvX21vZHVsb184XCIsXCJ0ZXh0XCI6XCJQZWRpZG9zIENsaWVudGVzXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJjYXJwZXRhUmFpelwiOlwicGVkaWRvc1wiLFwibm9tYnJlXCI6XCJQZWRpZG9zIENsaWVudGVzXCIsXCJ1cmxcIjpcIkxpc3RhclBlZGlkb3NDbGllbnRlc1wiLFwibW9kdWxvX2lkXCI6MTAsXCJwYXJlbnRfaWRcIjo4LFwib3BjaW9uZXNcIjpbe1wiaWRcIjoxMSxcIm5vbWJyZVwiOlwiTW9kaWZpY2FyIFBlZGlkb1wiLFwibW9kdWxvX2lkXCI6MTAsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJhbGlhc1wiOlwic3dfbW9kaWZpY2FyX3BlZGlkb1wiLFwiZXN0YWRvXCI6dHJ1ZSxcInNlbGVjY2lvbmFkb1wiOmZhbHNlLFwiZXN0YWRvX29wY2lvbl9yb2xcIjp0cnVlfSx7XCJpZFwiOjEyLFwibm9tYnJlXCI6XCJNb2RpZmljYXIgZXN0YWRvIGNvdGl6YWNpb25cIixcIm1vZHVsb19pZFwiOjEwLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwiYWxpYXNcIjpcInN3X21vZGlmaWNhcl9lc3RhZG9fY290aXphY2lvblwiLFwiZXN0YWRvXCI6dHJ1ZSxcInNlbGVjY2lvbmFkb1wiOmZhbHNlLFwiZXN0YWRvX29wY2lvbl9yb2xcIjp0cnVlfSx7XCJpZFwiOjEzLFwibm9tYnJlXCI6XCJFbnZpYXIgRW1haWwgUGVkaWRvc1wiLFwibW9kdWxvX2lkXCI6MTAsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJhbGlhc1wiOlwic3dfZW52aWFyX2VtYWlsX3BlZGlkb3NcIixcImVzdGFkb1wiOnRydWUsXCJzZWxlY2Npb25hZG9cIjpmYWxzZSxcImVzdGFkb19vcGNpb25fcm9sXCI6dHJ1ZX0se1wiaWRcIjoxNCxcIm5vbWJyZVwiOlwiR2VuZXJhciBSZXBvcnRlIFBlZGlkb3NcIixcIm1vZHVsb19pZFwiOjEwLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwiYWxpYXNcIjpcInN3X3JlcG9ydGVfcGVkaWRvc1wiLFwiZXN0YWRvXCI6dHJ1ZSxcInNlbGVjY2lvbmFkb1wiOmZhbHNlLFwiZXN0YWRvX29wY2lvbl9yb2xcIjp0cnVlfSx7XCJpZFwiOjE1LFwibm9tYnJlXCI6XCJPYnNlcnZhY2lvbiBDYXJ0ZXJhIFBlZGlkb3NcIixcIm1vZHVsb19pZFwiOjEwLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwiYWxpYXNcIjpcInN3X29ic2VydmFjaW9uX2NhcnRlcmFfcGVkaWRvc1wiLFwiZXN0YWRvXCI6dHJ1ZSxcInNlbGVjY2lvbmFkb1wiOmZhbHNlLFwiZXN0YWRvX29wY2lvbl9yb2xcIjp0cnVlfSx7XCJpZFwiOjE2LFwibm9tYnJlXCI6XCJWaXN1YWxpemFyIFBlZGlkb1wiLFwibW9kdWxvX2lkXCI6MTAsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJhbGlhc1wiOlwic3dfdmlzdWFsaXphcl9wZWRpZG9cIixcImVzdGFkb1wiOnRydWUsXCJzZWxlY2Npb25hZG9cIjpmYWxzZSxcImVzdGFkb19vcGNpb25fcm9sXCI6dHJ1ZX0se1wiaWRcIjoxNyxcIm5vbWJyZVwiOlwiQ3JlYXIgUGVkaWRvXCIsXCJtb2R1bG9faWRcIjoxMCxcIm9ic2VydmFjaW9uXCI6XCJcIixcImFsaWFzXCI6XCJzd19jcmVhcl9wZWRpZG9cIixcImVzdGFkb1wiOnRydWUsXCJzZWxlY2Npb25hZG9cIjpmYWxzZSxcImVzdGFkb19vcGNpb25fcm9sXCI6dHJ1ZX0se1wiaWRcIjoxOCxcIm5vbWJyZVwiOlwiTW9kaWZpY2FyIENvdGl6YWNpb25cIixcIm1vZHVsb19pZFwiOjEwLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwiYWxpYXNcIjpcInN3X21vZGlmaWNhcl9jb3RpemFjaW9uXCIsXCJlc3RhZG9cIjp0cnVlLFwic2VsZWNjaW9uYWRvXCI6ZmFsc2UsXCJlc3RhZG9fb3BjaW9uX3JvbFwiOnRydWV9LHtcImlkXCI6MTksXCJub21icmVcIjpcIkVudmlhciBFbWFpbCBDb3RpemFjaW9uZXNcIixcIm1vZHVsb19pZFwiOjEwLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwiYWxpYXNcIjpcInN3X2Vudmlhcl9lbWFpbF9jb3RpemFjaW9uZXNcIixcImVzdGFkb1wiOnRydWUsXCJzZWxlY2Npb25hZG9cIjpmYWxzZSxcImVzdGFkb19vcGNpb25fcm9sXCI6dHJ1ZX0se1wiaWRcIjoyMCxcIm5vbWJyZVwiOlwiR2VuZXJhciBSZXBvcnRlIENvdGl6YWNpb25lc1wiLFwibW9kdWxvX2lkXCI6MTAsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJhbGlhc1wiOlwic3dfcmVwb3J0ZV9jb3RpemFjaW9uZXNcIixcImVzdGFkb1wiOnRydWUsXCJzZWxlY2Npb25hZG9cIjpmYWxzZSxcImVzdGFkb19vcGNpb25fcm9sXCI6dHJ1ZX0se1wiaWRcIjoyMSxcIm5vbWJyZVwiOlwiT2JzZXJ2YWNpb24gQ2FydGVyYSBDb3RpemFjaW9uZXNcIixcIm1vZHVsb19pZFwiOjEwLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwiYWxpYXNcIjpcInN3X29ic2VydmFjaW9uX2NhcnRlcmFfY290aXphY2lvbmVzXCIsXCJlc3RhZG9cIjp0cnVlLFwic2VsZWNjaW9uYWRvXCI6ZmFsc2UsXCJlc3RhZG9fb3BjaW9uX3JvbFwiOnRydWV9LHtcImlkXCI6MjIsXCJub21icmVcIjpcIlZpc3VhbGl6YXIgQ290aXphY2lvblwiLFwibW9kdWxvX2lkXCI6MTAsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJhbGlhc1wiOlwic3dfdmlzdWFsaXphcl9jb3RpemFjaW9uXCIsXCJlc3RhZG9cIjp0cnVlLFwic2VsZWNjaW9uYWRvXCI6ZmFsc2UsXCJlc3RhZG9fb3BjaW9uX3JvbFwiOnRydWV9LHtcImlkXCI6MjMsXCJub21icmVcIjpcIkNyZWFyIENvdGl6YWNpb25cIixcIm1vZHVsb19pZFwiOjEwLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwiYWxpYXNcIjpcInN3X2NyZWFyX2NvdGl6YWNpb25cIixcImVzdGFkb1wiOnRydWUsXCJzZWxlY2Npb25hZG9cIjpmYWxzZSxcImVzdGFkb19vcGNpb25fcm9sXCI6dHJ1ZX0se1wiaWRcIjoyNyxcIm5vbWJyZVwiOlwiTm90aWZpY2FyIFNvbGljaXR1ZGVzXCIsXCJtb2R1bG9faWRcIjoxMCxcIm9ic2VydmFjaW9uXCI6XCJcIixcImFsaWFzXCI6XCJzd19ub3RpZmljYXJfYXByb2JhY2lvblwiLFwiZXN0YWRvXCI6dHJ1ZSxcInNlbGVjY2lvbmFkb1wiOmZhbHNlLFwiZXN0YWRvX29wY2lvbl9yb2xcIjp0cnVlfSx7XCJpZFwiOjI5LFwibm9tYnJlXCI6XCJDb25zdWx0YXJMb2dzXCIsXCJtb2R1bG9faWRcIjoxMCxcIm9ic2VydmFjaW9uXCI6XCJcIixcImFsaWFzXCI6XCJzd19jb25zdWx0YXJfbG9nc1wiLFwiZXN0YWRvXCI6dHJ1ZSxcInNlbGVjY2lvbmFkb1wiOmZhbHNlLFwiZXN0YWRvX29wY2lvbl9yb2xcIjp0cnVlfSx7XCJpZFwiOjQxLFwibm9tYnJlXCI6XCJBbnVsYXIgcGVkaWRvIGNsaWVudGVzXCIsXCJtb2R1bG9faWRcIjoxMCxcIm9ic2VydmFjaW9uXCI6XCJcIixcImFsaWFzXCI6XCJzd19hbnVsYWNpb25fcGVkaWRvc19jbGllbnRlc1wiLFwiZXN0YWRvXCI6dHJ1ZSxcInNlbGVjY2lvbmFkb1wiOmZhbHNlLFwiZXN0YWRvX29wY2lvbl9yb2xcIjp0cnVlfV0sXCJ2YXJpYWJsZXNcIjpbe1wiaWRcIjozLFwibm9tYnJlXCI6XCJDbGllbnRlc2Zhcm1hY2lhY29zbWl0ZXRcIixcInZhbG9yXCI6XCJOSVQtODkwMzA3MjAwLE5JVC04MDA0MDAzMDAsQ0MtMTE0Mzg1NDEzMyxDQy04ODI0NDM3MFwiLFwib2JzZXJ2YWNpb25cIjpcIk5pdCBkZSBsb3MgY2xpZW50ZXMgYSBsb3MgcXVlIHNlIHB1ZWRhIHJlYWxpemFyIHBlZGlkb3MgZW4gbGEgYm9kZWdhIGNvc21pdGV0IGRlc2RlIGxhIGJvZGVnYSBEdWFuYVwiLFwiZXN0YWRvXCI6dHJ1ZX1dLFwic3RhdGVcIjpcIkxpc3RhclBlZGlkb3NDbGllbnRlc1wiLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwibm9kb19wcmluY2lwYWxcIjpmYWxzZSxcImVzdGFkb1wiOmZhbHNlLFwiaXNQYWRyZVwiOmZhbHNlLFwic3dSZXBvcnRlXCI6XCIwXCIsXCJtb2R1bG9zUGFkcmVcIjpbXSxcIm1vZHVsb3NIaWpvXCI6W10sXCJlbXByZXNhc01vZHVsb3NcIjpbXSxcInJvbGVzTW9kdWxvc1wiOltdLFwiYWxpYXNcIjpudWxsLFwiZXNQYWRyZVwiOmZhbHNlfSx7XCJwcmVmaWpvXCI6XCJ1c3VhcmlvX21vZHVsb19cIixcImlkXCI6XCJ1c3VhcmlvX21vZHVsb18zMFwiLFwicGFyZW50XCI6XCIjXCIsXCJ0ZXh0XCI6XCJSZXBvcnRlc1wiLFwiaWNvblwiOm51bGwsXCJjYXJwZXRhUmFpelwiOlwicmVwb3J0ZXNcIixcIm5vbWJyZVwiOlwiUmVwb3J0ZXNcIixcInVybFwiOlwiUmVwb3J0ZXNTaXN0ZW1hXCIsXCJtb2R1bG9faWRcIjozMCxcInBhcmVudF9pZFwiOlwiI1wiLFwib3BjaW9uZXNcIjpbXSxcInZhcmlhYmxlc1wiOltdLFwic3RhdGVcIjpcIlJlcG9ydGVzU2lzdGVtYVwiLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwibm9kb19wcmluY2lwYWxcIjp0cnVlLFwiZXN0YWRvXCI6ZmFsc2UsXCJpc1BhZHJlXCI6ZmFsc2UsXCJzd1JlcG9ydGVcIjpcIjBcIixcIm1vZHVsb3NQYWRyZVwiOltdLFwibW9kdWxvc0hpam9cIjpbXSxcImVtcHJlc2FzTW9kdWxvc1wiOltdLFwicm9sZXNNb2R1bG9zXCI6W10sXCJhbGlhc1wiOlwicmVwb3J0ZXNcIixcImVzUGFkcmVcIjp0cnVlfSx7XCJwcmVmaWpvXCI6XCJ1c3VhcmlvX21vZHVsb19cIixcImlkXCI6XCJ1c3VhcmlvX21vZHVsb180NVwiLFwicGFyZW50XCI6XCJ1c3VhcmlvX21vZHVsb18yMlwiLFwidGV4dFwiOlwiQXV0b3JpemFjaW9uIENvbXByYXNcIixcImljb25cIjpcImdseXBoaWNvbiBnbHlwaGljb24tbGlzdC1hbHRcIixcImNhcnBldGFSYWl6XCI6XCJvcmRlbmVzY29tcHJhXCIsXCJub21icmVcIjpcIkF1dG9yaXphY2lvbiBDb21wcmFzXCIsXCJ1cmxcIjpcIkxpc3RhckF1dG9yaXphY2lvbmVzXCIsXCJtb2R1bG9faWRcIjo0NSxcInBhcmVudF9pZFwiOjIyLFwib3BjaW9uZXNcIjpbXSxcInZhcmlhYmxlc1wiOltdLFwic3RhdGVcIjpcIkxpc3RhckF1dG9yaXphY2lvbmVzXCIsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJub2RvX3ByaW5jaXBhbFwiOmZhbHNlLFwiZXN0YWRvXCI6ZmFsc2UsXCJpc1BhZHJlXCI6ZmFsc2UsXCJzd1JlcG9ydGVcIjpcIjBcIixcIm1vZHVsb3NQYWRyZVwiOltdLFwibW9kdWxvc0hpam9cIjpbXSxcImVtcHJlc2FzTW9kdWxvc1wiOltdLFwicm9sZXNNb2R1bG9zXCI6W10sXCJhbGlhc1wiOlwiYXV0b3JpemFjaW9uX2NvbXByYXNcIixcImVzUGFkcmVcIjpmYWxzZX0se1wicHJlZmlqb1wiOlwidXN1YXJpb19tb2R1bG9fXCIsXCJpZFwiOlwidXN1YXJpb19tb2R1bG9fNDJcIixcInBhcmVudFwiOlwidXN1YXJpb19tb2R1bG9fNDFcIixcInRleHRcIjpcIkNhamEgR2VuZXJhbFwiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwiY2FycGV0YVJhaXpcIjpcIkZhY3R1cmFjaW9uRGVzcGFjaG9zXCIsXCJub21icmVcIjpcIkNhamEgR2VuZXJhbFwiLFwidXJsXCI6XCJDYWphR2VuZXJhbFwiLFwibW9kdWxvX2lkXCI6NDIsXCJwYXJlbnRfaWRcIjo0MSxcIm9wY2lvbmVzXCI6W10sXCJ2YXJpYWJsZXNcIjpbXSxcInN0YXRlXCI6XCJDYWphR2VuZXJhbFwiLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwibm9kb19wcmluY2lwYWxcIjpmYWxzZSxcImVzdGFkb1wiOmZhbHNlLFwiaXNQYWRyZVwiOmZhbHNlLFwic3dSZXBvcnRlXCI6XCIwXCIsXCJtb2R1bG9zUGFkcmVcIjpbXSxcIm1vZHVsb3NIaWpvXCI6W10sXCJlbXByZXNhc01vZHVsb3NcIjpbXSxcInJvbGVzTW9kdWxvc1wiOltdLFwiYWxpYXNcIjpcImNhamFfZ2VuZXJhbFwiLFwiZXNQYWRyZVwiOmZhbHNlfSx7XCJwcmVmaWpvXCI6XCJ1c3VhcmlvX21vZHVsb19cIixcImlkXCI6XCJ1c3VhcmlvX21vZHVsb180N1wiLFwicGFyZW50XCI6XCJ1c3VhcmlvX21vZHVsb180NlwiLFwidGV4dFwiOlwiTG9nc1wiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwiY2FycGV0YVJhaXpcIjpcInNpc3RlbWFcIixcIm5vbWJyZVwiOlwiTG9nc1wiLFwidXJsXCI6XCJMb2dzXCIsXCJtb2R1bG9faWRcIjo0NyxcInBhcmVudF9pZFwiOjQ2LFwib3BjaW9uZXNcIjpbXSxcInZhcmlhYmxlc1wiOltdLFwic3RhdGVcIjpcIkxvZ3NcIixcIm9ic2VydmFjaW9uXCI6XCJcIixcIm5vZG9fcHJpbmNpcGFsXCI6ZmFsc2UsXCJlc3RhZG9cIjpmYWxzZSxcImlzUGFkcmVcIjpmYWxzZSxcInN3UmVwb3J0ZVwiOlwiMFwiLFwibW9kdWxvc1BhZHJlXCI6W10sXCJtb2R1bG9zSGlqb1wiOltdLFwiZW1wcmVzYXNNb2R1bG9zXCI6W10sXCJyb2xlc01vZHVsb3NcIjpbXSxcImFsaWFzXCI6XCJsb2dzXCIsXCJlc1BhZHJlXCI6ZmFsc2V9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzQ4XCIsXCJwYXJlbnRcIjpcInVzdWFyaW9fbW9kdWxvXzQ2XCIsXCJ0ZXh0XCI6XCJNb25pdG9yZW9cIixcImljb25cIjpcImdseXBoaWNvbiBnbHlwaGljb24tbGlzdC1hbHRcIixcImNhcnBldGFSYWl6XCI6XCJzaXN0ZW1hXCIsXCJub21icmVcIjpcIk1vbml0b3Jlb1wiLFwidXJsXCI6XCJTaXN0ZW1hXCIsXCJtb2R1bG9faWRcIjo0OCxcInBhcmVudF9pZFwiOjQ2LFwib3BjaW9uZXNcIjpbXSxcInZhcmlhYmxlc1wiOltdLFwic3RhdGVcIjpcIlNpc3RlbWFcIixcIm9ic2VydmFjaW9uXCI6XCJcIixcIm5vZG9fcHJpbmNpcGFsXCI6ZmFsc2UsXCJlc3RhZG9cIjpmYWxzZSxcImlzUGFkcmVcIjpmYWxzZSxcInN3UmVwb3J0ZVwiOlwiMFwiLFwibW9kdWxvc1BhZHJlXCI6W10sXCJtb2R1bG9zSGlqb1wiOltdLFwiZW1wcmVzYXNNb2R1bG9zXCI6W10sXCJyb2xlc01vZHVsb3NcIjpbXSxcImFsaWFzXCI6XCJtb25pdG9yZW9cIixcImVzUGFkcmVcIjpmYWxzZX0se1wicHJlZmlqb1wiOlwidXN1YXJpb19tb2R1bG9fXCIsXCJpZFwiOlwidXN1YXJpb19tb2R1bG9fNTVcIixcInBhcmVudFwiOlwidXN1YXJpb19tb2R1bG9fNDZcIixcInRleHRcIjpcIk1vdmlsXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJjYXJwZXRhUmFpelwiOlwic2lzdGVtYVwiLFwibm9tYnJlXCI6XCJNb3ZpbFwiLFwidXJsXCI6XCJNb3ZpbFwiLFwibW9kdWxvX2lkXCI6NTUsXCJwYXJlbnRfaWRcIjo0NixcIm9wY2lvbmVzXCI6W10sXCJ2YXJpYWJsZXNcIjpbXSxcInN0YXRlXCI6XCJNb3ZpbFwiLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwibm9kb19wcmluY2lwYWxcIjpmYWxzZSxcImVzdGFkb1wiOmZhbHNlLFwiaXNQYWRyZVwiOmZhbHNlLFwic3dSZXBvcnRlXCI6XCIwXCIsXCJtb2R1bG9zUGFkcmVcIjpbXSxcIm1vZHVsb3NIaWpvXCI6W10sXCJlbXByZXNhc01vZHVsb3NcIjpbXSxcInJvbGVzTW9kdWxvc1wiOltdLFwiYWxpYXNcIjpcIm1vdmlsXCIsXCJlc1BhZHJlXCI6ZmFsc2V9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzUyXCIsXCJwYXJlbnRcIjpcInVzdWFyaW9fbW9kdWxvXzMyXCIsXCJ0ZXh0XCI6XCJGb3JtdWxhY2lvbiBFeHRlcm5hXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJjYXJwZXRhUmFpelwiOlwiZm9ybXVsYWNpb25FeHRlcm5hXCIsXCJub21icmVcIjpcIkZvcm11bGFjaW9uIEV4dGVybmFcIixcInVybFwiOlwiRm9ybXVsYWNpb25FeHRlcm5hXCIsXCJtb2R1bG9faWRcIjo1MixcInBhcmVudF9pZFwiOjMyLFwib3BjaW9uZXNcIjpbXSxcInZhcmlhYmxlc1wiOltdLFwic3RhdGVcIjpcIkZvcm11bGFjaW9uRXh0ZXJuYVwiLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwibm9kb19wcmluY2lwYWxcIjpmYWxzZSxcImVzdGFkb1wiOmZhbHNlLFwiaXNQYWRyZVwiOmZhbHNlLFwic3dSZXBvcnRlXCI6XCIwXCIsXCJtb2R1bG9zUGFkcmVcIjpbXSxcIm1vZHVsb3NIaWpvXCI6W10sXCJlbXByZXNhc01vZHVsb3NcIjpbXSxcInJvbGVzTW9kdWxvc1wiOltdLFwiYWxpYXNcIjpcImZvcm11bGFjaW9uX2V4dGVybmFcIixcImVzUGFkcmVcIjpmYWxzZX0se1wicHJlZmlqb1wiOlwidXN1YXJpb19tb2R1bG9fXCIsXCJpZFwiOlwidXN1YXJpb19tb2R1bG9fMzJcIixcInBhcmVudFwiOlwiI1wiLFwidGV4dFwiOlwiRGlzcGVuc2FjaW9uXCIsXCJpY29uXCI6bnVsbCxcImNhcnBldGFSYWl6XCI6XCJkaXNwZW5zYWNpb25IY1wiLFwibm9tYnJlXCI6XCJEaXNwZW5zYWNpb25cIixcInVybFwiOlwiRGlzcGVuc2FjaW9uSGNcIixcIm1vZHVsb19pZFwiOjMyLFwicGFyZW50X2lkXCI6XCIjXCIsXCJvcGNpb25lc1wiOltdLFwidmFyaWFibGVzXCI6W10sXCJzdGF0ZVwiOlwiRGlzcGVuc2FjaW9uSGNcIixcIm9ic2VydmFjaW9uXCI6XCJcIixcIm5vZG9fcHJpbmNpcGFsXCI6dHJ1ZSxcImVzdGFkb1wiOmZhbHNlLFwiaXNQYWRyZVwiOmZhbHNlLFwic3dSZXBvcnRlXCI6XCIwXCIsXCJtb2R1bG9zUGFkcmVcIjpbXSxcIm1vZHVsb3NIaWpvXCI6W10sXCJlbXByZXNhc01vZHVsb3NcIjpbXSxcInJvbGVzTW9kdWxvc1wiOltdLFwiYWxpYXNcIjpcImRpc3BlbnNhY2lvblwiLFwiZXNQYWRyZVwiOnRydWV9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzQ2XCIsXCJwYXJlbnRcIjpcIiNcIixcInRleHRcIjpcIlNpc3RlbWFcIixcImljb25cIjpudWxsLFwiY2FycGV0YVJhaXpcIjpcInNpc3RlbWFcIixcIm5vbWJyZVwiOlwiU2lzdGVtYVwiLFwidXJsXCI6XCJTaXN0ZW1hXCIsXCJtb2R1bG9faWRcIjo0NixcInBhcmVudF9pZFwiOlwiI1wiLFwib3BjaW9uZXNcIjpbXSxcInZhcmlhYmxlc1wiOltdLFwic3RhdGVcIjpcIlNpc3RlbWFcIixcIm9ic2VydmFjaW9uXCI6XCJcIixcIm5vZG9fcHJpbmNpcGFsXCI6dHJ1ZSxcImVzdGFkb1wiOmZhbHNlLFwiaXNQYWRyZVwiOmZhbHNlLFwic3dSZXBvcnRlXCI6XCIwXCIsXCJtb2R1bG9zUGFkcmVcIjpbXSxcIm1vZHVsb3NIaWpvXCI6W10sXCJlbXByZXNhc01vZHVsb3NcIjpbXSxcInJvbGVzTW9kdWxvc1wiOltdLFwiYWxpYXNcIjpcInNpc3RlbWFcIixcImVzUGFkcmVcIjp0cnVlfSx7XCJwcmVmaWpvXCI6XCJ1c3VhcmlvX21vZHVsb19cIixcImlkXCI6XCJ1c3VhcmlvX21vZHVsb182MlwiLFwicGFyZW50XCI6XCJ1c3VhcmlvX21vZHVsb180MVwiLFwidGV4dFwiOlwiTm90YXMgUHJvdmVlZG9yZXNcIixcImljb25cIjpcImdseXBoaWNvbiBnbHlwaGljb24tbGlzdC1hbHRcIixcImNhcnBldGFSYWl6XCI6XCJOb3Rhc1Byb3ZlZWRvcmVzXCIsXCJub21icmVcIjpcIk5vdGFzIFByb3ZlZWRvcmVzXCIsXCJ1cmxcIjpcIk5vdGFzUHJvdmVlZG9yZXNcIixcIm1vZHVsb19pZFwiOjYyLFwicGFyZW50X2lkXCI6NDEsXCJvcGNpb25lc1wiOltdLFwidmFyaWFibGVzXCI6W10sXCJzdGF0ZVwiOlwiTm90YXNQcm92ZWVkb3Jlc1wiLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwibm9kb19wcmluY2lwYWxcIjpmYWxzZSxcImVzdGFkb1wiOmZhbHNlLFwiaXNQYWRyZVwiOmZhbHNlLFwic3dSZXBvcnRlXCI6XCIwXCIsXCJtb2R1bG9zUGFkcmVcIjpbXSxcIm1vZHVsb3NIaWpvXCI6W10sXCJlbXByZXNhc01vZHVsb3NcIjpbXSxcInJvbGVzTW9kdWxvc1wiOltdLFwiYWxpYXNcIjpcIm5vdGFzX3Byb3ZlZWRvcmVzXCIsXCJlc1BhZHJlXCI6ZmFsc2V9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzU0XCIsXCJwYXJlbnRcIjpcInVzdWFyaW9fbW9kdWxvXzQxXCIsXCJ0ZXh0XCI6XCJOb3Rhc1wiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwiY2FycGV0YVJhaXpcIjpcIkZhY3R1cmFjaW9uRGVzcGFjaG9zXCIsXCJub21icmVcIjpcIk5vdGFzXCIsXCJ1cmxcIjpcIk5vdGFzXCIsXCJtb2R1bG9faWRcIjo1NCxcInBhcmVudF9pZFwiOjQxLFwib3BjaW9uZXNcIjpbXSxcInZhcmlhYmxlc1wiOltdLFwic3RhdGVcIjpcIk5vdGFzXCIsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJub2RvX3ByaW5jaXBhbFwiOmZhbHNlLFwiZXN0YWRvXCI6ZmFsc2UsXCJpc1BhZHJlXCI6ZmFsc2UsXCJzd1JlcG9ydGVcIjpcIjBcIixcIm1vZHVsb3NQYWRyZVwiOltdLFwibW9kdWxvc0hpam9cIjpbXSxcImVtcHJlc2FzTW9kdWxvc1wiOltdLFwicm9sZXNNb2R1bG9zXCI6W10sXCJhbGlhc1wiOlwibm90YXNcIixcImVzUGFkcmVcIjpmYWxzZX0se1wicHJlZmlqb1wiOlwidXN1YXJpb19tb2R1bG9fXCIsXCJpZFwiOlwidXN1YXJpb19tb2R1bG9fNTZcIixcInBhcmVudFwiOlwiI1wiLFwidGV4dFwiOlwiR2VzdGlvbiBSb3RhY2lvbmVzXCIsXCJpY29uXCI6bnVsbCxcImNhcnBldGFSYWl6XCI6XCJnZXN0aW9uUm90YWNpb25lc1wiLFwibm9tYnJlXCI6XCJHZXN0aW9uIFJvdGFjaW9uZXNcIixcInVybFwiOlwiR2VzdGlvblJvdGFjaW9uZXNcIixcIm1vZHVsb19pZFwiOjU2LFwicGFyZW50X2lkXCI6XCIjXCIsXCJvcGNpb25lc1wiOltdLFwidmFyaWFibGVzXCI6W10sXCJzdGF0ZVwiOlwiR2VzdGlvblJvdGFjaW9uZXNcIixcIm9ic2VydmFjaW9uXCI6XCJcIixcIm5vZG9fcHJpbmNpcGFsXCI6dHJ1ZSxcImVzdGFkb1wiOmZhbHNlLFwiaXNQYWRyZVwiOmZhbHNlLFwic3dSZXBvcnRlXCI6XCIwXCIsXCJtb2R1bG9zUGFkcmVcIjpbXSxcIm1vZHVsb3NIaWpvXCI6W10sXCJlbXByZXNhc01vZHVsb3NcIjpbXSxcInJvbGVzTW9kdWxvc1wiOltdLFwiYWxpYXNcIjpcImdlc3Rpb25fcm90YWNpb25lc1wiLFwiZXNQYWRyZVwiOnRydWV9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzU3XCIsXCJwYXJlbnRcIjpcInVzdWFyaW9fbW9kdWxvXzU2XCIsXCJ0ZXh0XCI6XCJSZWdpc3Ryb1wiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwiY2FycGV0YVJhaXpcIjpcImdlc3Rpb25Sb3RhY2lvbmVzXCIsXCJub21icmVcIjpcIlJlZ2lzdHJvXCIsXCJ1cmxcIjpcIkdlc3Rpb25Sb3RhY2lvbmVzXCIsXCJtb2R1bG9faWRcIjo1NyxcInBhcmVudF9pZFwiOjU2LFwib3BjaW9uZXNcIjpbXSxcInZhcmlhYmxlc1wiOltdLFwic3RhdGVcIjpcIkdlc3Rpb25Sb3RhY2lvbmVzXCIsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJub2RvX3ByaW5jaXBhbFwiOmZhbHNlLFwiZXN0YWRvXCI6ZmFsc2UsXCJpc1BhZHJlXCI6ZmFsc2UsXCJzd1JlcG9ydGVcIjpcIjBcIixcIm1vZHVsb3NQYWRyZVwiOltdLFwibW9kdWxvc0hpam9cIjpbXSxcImVtcHJlc2FzTW9kdWxvc1wiOltdLFwicm9sZXNNb2R1bG9zXCI6W10sXCJhbGlhc1wiOlwicmVnaXN0cm9cIixcImVzUGFkcmVcIjpmYWxzZX0se1wicHJlZmlqb1wiOlwidXN1YXJpb19tb2R1bG9fXCIsXCJpZFwiOlwidXN1YXJpb19tb2R1bG9fNThcIixcInBhcmVudFwiOlwiI1wiLFwidGV4dFwiOlwiU2luY3Jvbml6YWNpb24gRG9jdW1lbnRvc1wiLFwiaWNvblwiOm51bGwsXCJjYXJwZXRhUmFpelwiOlwic2luY3Jvbml6YWNpb25cIixcIm5vbWJyZVwiOlwiU2luY3Jvbml6YWNpb24gRG9jdW1lbnRvc1wiLFwidXJsXCI6XCJTaW5jcm9uaXphY2lvbkRvY3VtZW50b3NcIixcIm1vZHVsb19pZFwiOjU4LFwicGFyZW50X2lkXCI6XCIjXCIsXCJvcGNpb25lc1wiOltdLFwidmFyaWFibGVzXCI6W10sXCJzdGF0ZVwiOlwiU2luY3Jvbml6YWNpb25Eb2N1bWVudG9zXCIsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJub2RvX3ByaW5jaXBhbFwiOnRydWUsXCJlc3RhZG9cIjpmYWxzZSxcImlzUGFkcmVcIjpmYWxzZSxcInN3UmVwb3J0ZVwiOlwiMFwiLFwibW9kdWxvc1BhZHJlXCI6W10sXCJtb2R1bG9zSGlqb1wiOltdLFwiZW1wcmVzYXNNb2R1bG9zXCI6W10sXCJyb2xlc01vZHVsb3NcIjpbXSxcImFsaWFzXCI6XCJzaW5jcm9uaXphY2lvbl9kb2N1bWVudG9zXCIsXCJlc1BhZHJlXCI6dHJ1ZX0se1wicHJlZmlqb1wiOlwidXN1YXJpb19tb2R1bG9fXCIsXCJpZFwiOlwidXN1YXJpb19tb2R1bG9fNjBcIixcInBhcmVudFwiOlwidXN1YXJpb19tb2R1bG9fNThcIixcInRleHRcIjpcIlNpbmNyb25pemFjaW9uIERvY1wiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwiY2FycGV0YVJhaXpcIjpcInNpbmNyb25pemFjaW9uXCIsXCJub21icmVcIjpcIlNpbmNyb25pemFjaW9uIERvY1wiLFwidXJsXCI6XCJTaW5jcm9uaXphY2lvbkRvY3VtZW50b3NcIixcIm1vZHVsb19pZFwiOjYwLFwicGFyZW50X2lkXCI6NTgsXCJvcGNpb25lc1wiOltdLFwidmFyaWFibGVzXCI6W10sXCJzdGF0ZVwiOlwiU2luY3Jvbml6YWNpb25Eb2N1bWVudG9zXCIsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJub2RvX3ByaW5jaXBhbFwiOmZhbHNlLFwiZXN0YWRvXCI6ZmFsc2UsXCJpc1BhZHJlXCI6ZmFsc2UsXCJzd1JlcG9ydGVcIjpcIjBcIixcIm1vZHVsb3NQYWRyZVwiOltdLFwibW9kdWxvc0hpam9cIjpbXSxcImVtcHJlc2FzTW9kdWxvc1wiOltdLFwicm9sZXNNb2R1bG9zXCI6W10sXCJhbGlhc1wiOlwic2luY3Jvbml6YWNpb25fZG9jXCIsXCJlc1BhZHJlXCI6ZmFsc2V9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzU5XCIsXCJwYXJlbnRcIjpcInVzdWFyaW9fbW9kdWxvXzU4XCIsXCJ0ZXh0XCI6XCJBc2lnbmFjaW9uIGRlIEN1ZW50YXNcIixcImljb25cIjpcImdseXBoaWNvbiBnbHlwaGljb24tbGlzdC1hbHRcIixcImNhcnBldGFSYWl6XCI6XCJzaW5jcm9uaXphY2lvblwiLFwibm9tYnJlXCI6XCJBc2lnbmFjaW9uIGRlIEN1ZW50YXNcIixcInVybFwiOlwiQXNpZ25hY2lvbkN1ZW50YXNcIixcIm1vZHVsb19pZFwiOjU5LFwicGFyZW50X2lkXCI6NTgsXCJvcGNpb25lc1wiOltdLFwidmFyaWFibGVzXCI6W10sXCJzdGF0ZVwiOlwiQXNpZ25hY2lvbkN1ZW50YXNcIixcIm9ic2VydmFjaW9uXCI6XCJcIixcIm5vZG9fcHJpbmNpcGFsXCI6ZmFsc2UsXCJlc3RhZG9cIjpmYWxzZSxcImlzUGFkcmVcIjpmYWxzZSxcInN3UmVwb3J0ZVwiOlwiMFwiLFwibW9kdWxvc1BhZHJlXCI6W10sXCJtb2R1bG9zSGlqb1wiOltdLFwiZW1wcmVzYXNNb2R1bG9zXCI6W10sXCJyb2xlc01vZHVsb3NcIjpbXSxcImFsaWFzXCI6XCJhc2lnbmFjaW9uX2RlX2N1ZW50YXNcIixcImVzUGFkcmVcIjpmYWxzZX0se1wicHJlZmlqb1wiOlwidXN1YXJpb19tb2R1bG9fXCIsXCJpZFwiOlwidXN1YXJpb19tb2R1bG9fMjdcIixcInBhcmVudFwiOlwidXN1YXJpb19tb2R1bG9fMjZcIixcInRleHRcIjpcIlZhbGlkYWNpb24gRWdyZXNvc1wiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwiY2FycGV0YVJhaXpcIjpcInZhbGlkYWNpb25kZXNwYWNob3NcIixcIm5vbWJyZVwiOlwiVmFsaWRhY2lvbiBFZ3Jlc29zXCIsXCJ1cmxcIjpcIlZhbGlkYWNpb25FZ3Jlc29zXCIsXCJtb2R1bG9faWRcIjoyNyxcInBhcmVudF9pZFwiOjI2LFwib3BjaW9uZXNcIjpbXSxcInZhcmlhYmxlc1wiOltdLFwic3RhdGVcIjpcIlZhbGlkYWNpb25FZ3Jlc29zXCIsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJub2RvX3ByaW5jaXBhbFwiOmZhbHNlLFwiZXN0YWRvXCI6ZmFsc2UsXCJpc1BhZHJlXCI6ZmFsc2UsXCJzd1JlcG9ydGVcIjpcIjBcIixcIm1vZHVsb3NQYWRyZVwiOltdLFwibW9kdWxvc0hpam9cIjpbXSxcImVtcHJlc2FzTW9kdWxvc1wiOltdLFwicm9sZXNNb2R1bG9zXCI6W10sXCJhbGlhc1wiOm51bGwsXCJlc1BhZHJlXCI6ZmFsc2V9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzYxXCIsXCJwYXJlbnRcIjpcInVzdWFyaW9fbW9kdWxvXzI2XCIsXCJ0ZXh0XCI6XCJSZWdpc3RybyBFbnRyYWRhIHkgU2FsaWRhXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJjYXJwZXRhUmFpelwiOlwidmFsaWRhY2lvbmRlc3BhY2hvc1wiLFwibm9tYnJlXCI6XCJSZWdpc3RybyBFbnRyYWRhIHkgU2FsaWRhXCIsXCJ1cmxcIjpcIkVudHJhZGFTYWxpZGFcIixcIm1vZHVsb19pZFwiOjYxLFwicGFyZW50X2lkXCI6MjYsXCJvcGNpb25lc1wiOltdLFwidmFyaWFibGVzXCI6W10sXCJzdGF0ZVwiOlwiRW50cmFkYVNhbGlkYVwiLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwibm9kb19wcmluY2lwYWxcIjpmYWxzZSxcImVzdGFkb1wiOmZhbHNlLFwiaXNQYWRyZVwiOmZhbHNlLFwic3dSZXBvcnRlXCI6XCIwXCIsXCJtb2R1bG9zUGFkcmVcIjpbXSxcIm1vZHVsb3NIaWpvXCI6W10sXCJlbXByZXNhc01vZHVsb3NcIjpbXSxcInJvbGVzTW9kdWxvc1wiOltdLFwiYWxpYXNcIjpcInJlZ2lzdHJvX2VudHJhZGFfeV9zYWxpZGFcIixcImVzUGFkcmVcIjpmYWxzZX0se1wicHJlZmlqb1wiOlwidXN1YXJpb19tb2R1bG9fXCIsXCJpZFwiOlwidXN1YXJpb19tb2R1bG9fMjZcIixcInBhcmVudFwiOlwiI1wiLFwidGV4dFwiOlwiVmFsaWRhY2lvbiBEZXNwYWNob3NcIixcImljb25cIjpudWxsLFwiY2FycGV0YVJhaXpcIjpcInZhbGlkYWNpb25kZXNwYWNob3NcIixcIm5vbWJyZVwiOlwiVmFsaWRhY2lvbiBEZXNwYWNob3NcIixcInVybFwiOlwiVmFsaWRhY2lvbkVncmVzb3NcIixcIm1vZHVsb19pZFwiOjI2LFwicGFyZW50X2lkXCI6XCIjXCIsXCJvcGNpb25lc1wiOltdLFwidmFyaWFibGVzXCI6W10sXCJzdGF0ZVwiOlwiVmFsaWRhY2lvbkVncmVzb3NcIixcIm9ic2VydmFjaW9uXCI6XCJcIixcIm5vZG9fcHJpbmNpcGFsXCI6dHJ1ZSxcImVzdGFkb1wiOmZhbHNlLFwiaXNQYWRyZVwiOmZhbHNlLFwic3dSZXBvcnRlXCI6XCIwXCIsXCJtb2R1bG9zUGFkcmVcIjpbXSxcIm1vZHVsb3NIaWpvXCI6W10sXCJlbXByZXNhc01vZHVsb3NcIjpbXSxcInJvbGVzTW9kdWxvc1wiOltdLFwiYWxpYXNcIjpcInZhbGlkYWNpb25fZGVzcGFjaG9zXCIsXCJlc1BhZHJlXCI6dHJ1ZX0se1wicHJlZmlqb1wiOlwidXN1YXJpb19tb2R1bG9fXCIsXCJpZFwiOlwidXN1YXJpb19tb2R1bG9fNDFcIixcInBhcmVudFwiOlwiI1wiLFwidGV4dFwiOlwiRmFjdHVyYWNpb25cIixcImljb25cIjpudWxsLFwiY2FycGV0YVJhaXpcIjpcIkZhY3R1cmFjaW9uRGVzcGFjaG9zXCIsXCJub21icmVcIjpcIkZhY3R1cmFjaW9uXCIsXCJ1cmxcIjpcIkRlc3BhY2hvXCIsXCJtb2R1bG9faWRcIjo0MSxcInBhcmVudF9pZFwiOlwiI1wiLFwib3BjaW9uZXNcIjpbXSxcInZhcmlhYmxlc1wiOltdLFwic3RhdGVcIjpcIkRlc3BhY2hvXCIsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJub2RvX3ByaW5jaXBhbFwiOnRydWUsXCJlc3RhZG9cIjpmYWxzZSxcImlzUGFkcmVcIjpmYWxzZSxcInN3UmVwb3J0ZVwiOlwiMFwiLFwibW9kdWxvc1BhZHJlXCI6W10sXCJtb2R1bG9zSGlqb1wiOltdLFwiZW1wcmVzYXNNb2R1bG9zXCI6W10sXCJyb2xlc01vZHVsb3NcIjpbXSxcImFsaWFzXCI6XCJmYWN0dXJhY2lvblwiLFwiZXNQYWRyZVwiOnRydWV9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzYzXCIsXCJwYXJlbnRcIjpcInVzdWFyaW9fbW9kdWxvXzhcIixcInRleHRcIjpcIlBhcmFtZXRyaXphY2lvbiBQcm9kdWN0b3MgQ2xpZW50ZXNcIixcImljb25cIjpcImdseXBoaWNvbiBnbHlwaGljb24tbGlzdC1hbHRcIixcImNhcnBldGFSYWl6XCI6XCJQYXJhbWV0cml6YWNpb25Qcm9kdWN0b3NDbGllbnRlc1wiLFwibm9tYnJlXCI6XCJQYXJhbWV0cml6YWNpb24gUHJvZHVjdG9zIENsaWVudGVzXCIsXCJ1cmxcIjpcIlBhcmFtZXRyaXphY2lvblByb2R1Y3Rvc0NsaWVudGVzXCIsXCJtb2R1bG9faWRcIjo2MyxcInBhcmVudF9pZFwiOjgsXCJvcGNpb25lc1wiOlt7XCJpZFwiOjQ1LFwibm9tYnJlXCI6XCJQZXJtaXNvIGNhbWJpYXIgZXN0YWRvIGNvbnRyYXRvXCIsXCJtb2R1bG9faWRcIjo2MyxcIm9ic2VydmFjaW9uXCI6XCJcIixcImFsaWFzXCI6XCJzd19wZXJtaXNvX2NhbWJpYXJfZXN0YWRvX2NvbnRyYXRvXCIsXCJlc3RhZG9cIjp0cnVlLFwic2VsZWNjaW9uYWRvXCI6ZmFsc2UsXCJlc3RhZG9fb3BjaW9uX3JvbFwiOnRydWV9LHtcImlkXCI6NDYsXCJub21icmVcIjpcIlBlcm1pc28gbW9kaWZpY2FyIHByb2R1Y3RvcyBjb250cmF0b3NcIixcIm1vZHVsb19pZFwiOjYzLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwiYWxpYXNcIjpcInN3X3Blcm1pc29fbW9kaWZpY2FyX3Byb2R1Y3Rvc19jb250cmF0b3NcIixcImVzdGFkb1wiOnRydWUsXCJzZWxlY2Npb25hZG9cIjpmYWxzZSxcImVzdGFkb19vcGNpb25fcm9sXCI6dHJ1ZX0se1wiaWRcIjo0NyxcIm5vbWJyZVwiOlwiUGVybWlzbyBjcmVhciBjb250cmF0b1wiLFwibW9kdWxvX2lkXCI6NjMsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJhbGlhc1wiOlwic3dfcGVybWlzb19jcmVhcl9jb250cmF0b1wiLFwiZXN0YWRvXCI6dHJ1ZSxcInNlbGVjY2lvbmFkb1wiOmZhbHNlLFwiZXN0YWRvX29wY2lvbl9yb2xcIjp0cnVlfSx7XCJpZFwiOjQ4LFwibm9tYnJlXCI6XCJQZXJtaXNvIGJvdG9uIGF1dG9yaXphciBjYXJ0ZXJhXCIsXCJtb2R1bG9faWRcIjo2MyxcIm9ic2VydmFjaW9uXCI6XCJcIixcImFsaWFzXCI6XCJzd19ib3Rvbl9hdXRvcml6YXJfY2FydGVyYVwiLFwiZXN0YWRvXCI6dHJ1ZSxcInNlbGVjY2lvbmFkb1wiOmZhbHNlLFwiZXN0YWRvX29wY2lvbl9yb2xcIjp0cnVlfSx7XCJpZFwiOjQ5LFwibm9tYnJlXCI6XCJQZXJtaXNvIGFjdHVhbGl6YXIgY29udHJhdG9cIixcIm1vZHVsb19pZFwiOjYzLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwiYWxpYXNcIjpcInN3X3Blcm1pc29fYWN0dWFsaXphcl9jb250cmF0b1wiLFwiZXN0YWRvXCI6dHJ1ZSxcInNlbGVjY2lvbmFkb1wiOmZhbHNlLFwiZXN0YWRvX29wY2lvbl9yb2xcIjp0cnVlfSx7XCJpZFwiOjUwLFwibm9tYnJlXCI6XCJQZXJtaXNvIGFncmVnYXIgcHJvZHVjdG9zIGFsIGNvbnRyYXRvXCIsXCJtb2R1bG9faWRcIjo2MyxcIm9ic2VydmFjaW9uXCI6XCJcIixcImFsaWFzXCI6XCJzd19wZXJtaXNvX2FncmVnYXJfcHJvZHVjdG9zX2NvbnRyYXRvXCIsXCJlc3RhZG9cIjp0cnVlLFwic2VsZWNjaW9uYWRvXCI6ZmFsc2UsXCJlc3RhZG9fb3BjaW9uX3JvbFwiOnRydWV9XSxcInZhcmlhYmxlc1wiOltdLFwic3RhdGVcIjpcIlBhcmFtZXRyaXphY2lvblByb2R1Y3Rvc0NsaWVudGVzXCIsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJub2RvX3ByaW5jaXBhbFwiOmZhbHNlLFwiZXN0YWRvXCI6ZmFsc2UsXCJpc1BhZHJlXCI6ZmFsc2UsXCJzd1JlcG9ydGVcIjpcIjBcIixcIm1vZHVsb3NQYWRyZVwiOltdLFwibW9kdWxvc0hpam9cIjpbXSxcImVtcHJlc2FzTW9kdWxvc1wiOltdLFwicm9sZXNNb2R1bG9zXCI6W10sXCJhbGlhc1wiOlwicGFyYW1ldHJpemFjaW9uX3Byb2R1Y3Rvc19jbGllbnRlc1wiLFwiZXNQYWRyZVwiOmZhbHNlfSx7XCJwcmVmaWpvXCI6XCJ1c3VhcmlvX21vZHVsb19cIixcImlkXCI6XCJ1c3VhcmlvX21vZHVsb184XCIsXCJwYXJlbnRcIjpcIiNcIixcInRleHRcIjpcIkFkbWluaXN0cmFjaW9uIFBlZGlkb3NcIixcImljb25cIjpudWxsLFwiY2FycGV0YVJhaXpcIjpcInBlZGlkb3NcIixcIm5vbWJyZVwiOlwiQWRtaW5pc3RyYWNpb24gUGVkaWRvc1wiLFwidXJsXCI6XCJBc2lnbmFyUGVkaWRvc1wiLFwibW9kdWxvX2lkXCI6OCxcInBhcmVudF9pZFwiOlwiI1wiLFwib3BjaW9uZXNcIjpbXSxcInZhcmlhYmxlc1wiOltdLFwic3RhdGVcIjpcIkFzaWduYXJQZWRpZG9zXCIsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJub2RvX3ByaW5jaXBhbFwiOnRydWUsXCJlc3RhZG9cIjpmYWxzZSxcImlzUGFkcmVcIjpmYWxzZSxcInN3UmVwb3J0ZVwiOlwiMFwiLFwibW9kdWxvc1BhZHJlXCI6W10sXCJtb2R1bG9zSGlqb1wiOltdLFwiZW1wcmVzYXNNb2R1bG9zXCI6W10sXCJyb2xlc01vZHVsb3NcIjpbXSxcImFsaWFzXCI6XCJhZG1pbmlzdHJhY2lvbl9wZWRpZG9zXCIsXCJlc1BhZHJlXCI6dHJ1ZX0se1wicHJlZmlqb1wiOlwidXN1YXJpb19tb2R1bG9fXCIsXCJpZFwiOlwidXN1YXJpb19tb2R1bG9fNjRcIixcInBhcmVudFwiOlwiI1wiLFwidGV4dFwiOlwiQXVkaXRvcmlhc1wiLFwiaWNvblwiOm51bGwsXCJjYXJwZXRhUmFpelwiOlwiYXVkaXRvcmlhc1wiLFwibm9tYnJlXCI6XCJBdWRpdG9yaWFzXCIsXCJ1cmxcIjpcIkF1ZGl0b3JpYXNcIixcIm1vZHVsb19pZFwiOjY0LFwicGFyZW50X2lkXCI6XCIjXCIsXCJvcGNpb25lc1wiOltdLFwidmFyaWFibGVzXCI6W10sXCJzdGF0ZVwiOlwiQXVkaXRvcmlhc1wiLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwibm9kb19wcmluY2lwYWxcIjp0cnVlLFwiZXN0YWRvXCI6ZmFsc2UsXCJpc1BhZHJlXCI6ZmFsc2UsXCJzd1JlcG9ydGVcIjpcIjBcIixcIm1vZHVsb3NQYWRyZVwiOltdLFwibW9kdWxvc0hpam9cIjpbXSxcImVtcHJlc2FzTW9kdWxvc1wiOltdLFwicm9sZXNNb2R1bG9zXCI6W10sXCJhbGlhc1wiOlwiYXVkaXRvcmlhc1wiLFwiZXNQYWRyZVwiOnRydWV9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzY1XCIsXCJwYXJlbnRcIjpcInVzdWFyaW9fbW9kdWxvXzY0XCIsXCJ0ZXh0XCI6XCJBdWRpdG9yaWEgQ29udHJhdG9zXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJjYXJwZXRhUmFpelwiOlwiYXVkaXRvcmlhc1wiLFwibm9tYnJlXCI6XCJBdWRpdG9yaWEgQ29udHJhdG9zXCIsXCJ1cmxcIjpcIkF1ZGl0b3JpYUNvbnRyYXRvc1wiLFwibW9kdWxvX2lkXCI6NjUsXCJwYXJlbnRfaWRcIjo2NCxcIm9wY2lvbmVzXCI6W10sXCJ2YXJpYWJsZXNcIjpbXSxcInN0YXRlXCI6XCJBdWRpdG9yaWFDb250cmF0b3NcIixcIm9ic2VydmFjaW9uXCI6XCJcIixcIm5vZG9fcHJpbmNpcGFsXCI6ZmFsc2UsXCJlc3RhZG9cIjpmYWxzZSxcImlzUGFkcmVcIjpmYWxzZSxcInN3UmVwb3J0ZVwiOlwiMFwiLFwibW9kdWxvc1BhZHJlXCI6W10sXCJtb2R1bG9zSGlqb1wiOltdLFwiZW1wcmVzYXNNb2R1bG9zXCI6W10sXCJyb2xlc01vZHVsb3NcIjpbXSxcImFsaWFzXCI6XCJhdWRpdG9yaWFfY29udHJhdG9zXCIsXCJlc1BhZHJlXCI6ZmFsc2V9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzY3XCIsXCJwYXJlbnRcIjpcInVzdWFyaW9fbW9kdWxvXzY2XCIsXCJ0ZXh0XCI6XCJHZXN0aW9uYXIgTWVuc2FqZXNcIixcImljb25cIjpcImdseXBoaWNvbiBnbHlwaGljb24tbGlzdC1hbHRcIixcImNhcnBldGFSYWl6XCI6XCJtZW5zYWplcmlhXCIsXCJub21icmVcIjpcIkdlc3Rpb25hciBNZW5zYWplc1wiLFwidXJsXCI6XCJHZXN0aW9uYXJNZW5zYWplc1wiLFwibW9kdWxvX2lkXCI6NjcsXCJwYXJlbnRfaWRcIjo2NixcIm9wY2lvbmVzXCI6W10sXCJ2YXJpYWJsZXNcIjpbXSxcInN0YXRlXCI6XCJHZXN0aW9uYXJNZW5zYWplc1wiLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwibm9kb19wcmluY2lwYWxcIjpmYWxzZSxcImVzdGFkb1wiOmZhbHNlLFwiaXNQYWRyZVwiOmZhbHNlLFwic3dSZXBvcnRlXCI6XCIwXCIsXCJtb2R1bG9zUGFkcmVcIjpbXSxcIm1vZHVsb3NIaWpvXCI6W10sXCJlbXByZXNhc01vZHVsb3NcIjpbXSxcInJvbGVzTW9kdWxvc1wiOltdLFwiYWxpYXNcIjpcImdlc3Rpb25hcl9tZW5zYWplc1wiLFwiZXNQYWRyZVwiOmZhbHNlfSx7XCJwcmVmaWpvXCI6XCJ1c3VhcmlvX21vZHVsb19cIixcImlkXCI6XCJ1c3VhcmlvX21vZHVsb182NlwiLFwicGFyZW50XCI6XCIjXCIsXCJ0ZXh0XCI6XCJNZW5zYWplc1wiLFwiaWNvblwiOm51bGwsXCJjYXJwZXRhUmFpelwiOlwibWVuc2FqZXJpYVwiLFwibm9tYnJlXCI6XCJNZW5zYWplc1wiLFwidXJsXCI6XCJHZXN0aW9uYXJNZW5zYWplc1wiLFwibW9kdWxvX2lkXCI6NjYsXCJwYXJlbnRfaWRcIjpcIiNcIixcIm9wY2lvbmVzXCI6W10sXCJ2YXJpYWJsZXNcIjpbXSxcInN0YXRlXCI6XCJHZXN0aW9uYXJNZW5zYWplc1wiLFwib2JzZXJ2YWNpb25cIjpcIlwiLFwibm9kb19wcmluY2lwYWxcIjp0cnVlLFwiZXN0YWRvXCI6ZmFsc2UsXCJpc1BhZHJlXCI6ZmFsc2UsXCJzd1JlcG9ydGVcIjpcIjBcIixcIm1vZHVsb3NQYWRyZVwiOltdLFwibW9kdWxvc0hpam9cIjpbXSxcImVtcHJlc2FzTW9kdWxvc1wiOltdLFwicm9sZXNNb2R1bG9zXCI6W10sXCJhbGlhc1wiOlwibWVuc2FqZXNcIixcImVzUGFkcmVcIjp0cnVlfSx7XCJwcmVmaWpvXCI6XCJ1c3VhcmlvX21vZHVsb19cIixcImlkXCI6XCJ1c3VhcmlvX21vZHVsb18zNVwiLFwicGFyZW50XCI6XCJ1c3VhcmlvX21vZHVsb18zNFwiLFwidGV4dFwiOlwiQ29uZmlndXJhY2lvbiBDaGF0XCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWZpbGVcIixcImNhcnBldGFSYWl6XCI6XCJjaGF0XCIsXCJub21icmVcIjpcIkNvbmZpZ3VyYWNpb24gQ2hhdFwiLFwidXJsXCI6XCJDaGF0RHVzb2Z0XCIsXCJtb2R1bG9faWRcIjozNSxcInBhcmVudF9pZFwiOjM0LFwib3BjaW9uZXNcIjpbe1wiaWRcIjozMyxcIm5vbWJyZVwiOlwiR3VhcmRhciBncnVwb3NcIixcIm1vZHVsb19pZFwiOjM1LFwib2JzZXJ2YWNpb25cIjpcIlwiLFwiYWxpYXNcIjpcInN3X2d1YXJkYXJfZ3J1cG9cIixcImVzdGFkb1wiOnRydWUsXCJzZWxlY2Npb25hZG9cIjpmYWxzZSxcImVzdGFkb19vcGNpb25fcm9sXCI6dHJ1ZX0se1wiaWRcIjozNCxcIm5vbWJyZVwiOlwiR3VhcmRhciBjb252ZXJzYWNpb25cIixcIm1vZHVsb19pZFwiOjM1LFwib2JzZXJ2YWNpb25cIjpcIlwiLFwiYWxpYXNcIjpcInN3X2d1YXJkYXJfY29udmVyc2FjaW9uXCIsXCJlc3RhZG9cIjp0cnVlLFwic2VsZWNjaW9uYWRvXCI6ZmFsc2UsXCJlc3RhZG9fb3BjaW9uX3JvbFwiOnRydWV9LHtcImlkXCI6MzUsXCJub21icmVcIjpcIkNvbnZlcnNhY2lvbiBpbmRpdmlkdWFsXCIsXCJtb2R1bG9faWRcIjozNSxcIm9ic2VydmFjaW9uXCI6XCJcIixcImFsaWFzXCI6XCJzd19jb252ZXJzYWNpb25faW5kaXZpZHVhbFwiLFwiZXN0YWRvXCI6dHJ1ZSxcInNlbGVjY2lvbmFkb1wiOmZhbHNlLFwiZXN0YWRvX29wY2lvbl9yb2xcIjp0cnVlfV0sXCJ2YXJpYWJsZXNcIjpbXSxcInN0YXRlXCI6XCJDaGF0RHVzb2Z0XCIsXCJvYnNlcnZhY2lvblwiOlwiXCIsXCJub2RvX3ByaW5jaXBhbFwiOmZhbHNlLFwiZXN0YWRvXCI6ZmFsc2UsXCJpc1BhZHJlXCI6ZmFsc2UsXCJzd1JlcG9ydGVcIjpcIjBcIixcIm1vZHVsb3NQYWRyZVwiOltdLFwibW9kdWxvc0hpam9cIjpbXSxcImVtcHJlc2FzTW9kdWxvc1wiOltdLFwicm9sZXNNb2R1bG9zXCI6W10sXCJhbGlhc1wiOlwiY29uZmlndXJhY2lvbl9jaGF0XCIsXCJlc1BhZHJlXCI6ZmFsc2V9LHtcInByZWZpam9cIjpcInVzdWFyaW9fbW9kdWxvX1wiLFwiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzM0XCIsXCJwYXJlbnRcIjpcIiNcIixcInRleHRcIjpcIkNoYXRcIixcImljb25cIjpudWxsLFwiY2FycGV0YVJhaXpcIjpcImNoYXRcIixcIm5vbWJyZVwiOlwiQ2hhdFwiLFwidXJsXCI6XCJDaGF0RHVzb2Z0XCIsXCJtb2R1bG9faWRcIjozNCxcInBhcmVudF9pZFwiOlwiI1wiLFwib3BjaW9uZXNcIjpbXSxcInZhcmlhYmxlc1wiOltdLFwic3RhdGVcIjpcIkNoYXREdXNvZnRcIixcIm9ic2VydmFjaW9uXCI6XCJcIixcIm5vZG9fcHJpbmNpcGFsXCI6dHJ1ZSxcImVzdGFkb1wiOmZhbHNlLFwiaXNQYWRyZVwiOmZhbHNlLFwic3dSZXBvcnRlXCI6XCIwXCIsXCJtb2R1bG9zUGFkcmVcIjpbXSxcIm1vZHVsb3NIaWpvXCI6W10sXCJlbXByZXNhc01vZHVsb3NcIjpbXSxcInJvbGVzTW9kdWxvc1wiOltdLFwiYWxpYXNcIjpcImNoYXRcIixcImVzUGFkcmVcIjp0cnVlfV0sXCJvYmpldG9Nb2R1bG9zXCI6e1wiRGFzaGJvYXJkXCI6e1wiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzE2XCIsXCJwYXJlbnRcIjoxNSxcIm5vbWJyZVwiOlwiRGFzaGJvYXJkXCIsXCJzdGF0ZVwiOlwiRGFzaGJvYXJkXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJvcGNpb25lc1wiOntcInN3X211bHRpcGxlc19jb25leGlvbmVzXCI6dHJ1ZX0sXCJ2YXJpYWJsZXNcIjp7fSxcImVzUGFkcmVcIjpmYWxzZSxcImFsaWFzXCI6XCJkYXNoYm9hcmRcIn0sXCJMaXN0YXJBY3Rhc1wiOntcImlkXCI6XCJ1c3VhcmlvX21vZHVsb180OVwiLFwicGFyZW50XCI6MjIsXCJub21icmVcIjpcIkFjdGFzIFRlY25pY2FzIFByb2R1Y3Rvc1wiLFwic3RhdGVcIjpcIkxpc3RhckFjdGFzXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJvcGNpb25lc1wiOnt9LFwidmFyaWFibGVzXCI6e1wiUGVyc29uYUFwcnVlYmFcIjpcIk9TQ0FSIEFORFJBREUgRkxPUkVaXCJ9LFwiZXNQYWRyZVwiOmZhbHNlLFwiYWxpYXNcIjpcImFjdGFzX3RlY25pY2FzX3Byb2R1Y3Rvc1wifSxcIkxpc3RhclBlZGlkb3NGYXJtYWNpYXNcIjp7XCJpZFwiOlwidXN1YXJpb19tb2R1bG9fMTFcIixcInBhcmVudFwiOjgsXCJub21icmVcIjpcIlBlZGlkb3MgRmFybWFjaWFzXCIsXCJzdGF0ZVwiOlwiTGlzdGFyUGVkaWRvc0Zhcm1hY2lhc1wiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwib3BjaW9uZXNcIjp7XCJzd19tb2RpZmljYWNpb25fZXNwZWNpYWxfcGVkaWRvc1wiOnRydWUsXCJzd19jcmVhcl9wZWRpZG9cIjp0cnVlLFwic3dfY29uc3VsdGFyX3BlZGlkb1wiOnRydWUsXCJzd19jYXJnYXJfcGxhbm9cIjp0cnVlLFwic3dfbW9kaWZpY2FyX3BlZGlkb1wiOnRydWUsXCJzd19lbGltaW5hcl90ZW1wb3JhbFwiOnRydWUsXCJzd19jb25zdWx0YXJfbG9nc1wiOnRydWUsXCJzd19hbnVsYWNpb25fcGVkaWRvc19mYXJtYWNpYVwiOnRydWV9LFwidmFyaWFibGVzXCI6e30sXCJlc1BhZHJlXCI6ZmFsc2UsXCJhbGlhc1wiOlwicGVkaWRvc19mYXJtYWNpYXNcIn0sXCJBdWRpdGFyUGVkaWRvc1wiOntcImlkXCI6XCJ1c3VhcmlvX21vZHVsb18xMlwiLFwicGFyZW50XCI6OCxcIm5vbWJyZVwiOlwiQXVkaXRvcmlhXCIsXCJzdGF0ZVwiOlwiQXVkaXRhclBlZGlkb3NcIixcImljb25cIjpcImdseXBoaWNvbiBnbHlwaGljb24tbGlzdC1hbHRcIixcIm9wY2lvbmVzXCI6e30sXCJ2YXJpYWJsZXNcIjp7fSxcImVzUGFkcmVcIjpmYWxzZSxcImFsaWFzXCI6bnVsbH0sXCJHZXN0aW9uYXJQbGFuaWxsYXNGYXJtYWNpYXNcIjp7XCJpZFwiOlwidXN1YXJpb19tb2R1bG9fMjFcIixcInBhcmVudFwiOjEzLFwibm9tYnJlXCI6XCJHZXN0aW9uYXIgUGxhbmlsbGFzIEZhcm1hY2lhc1wiLFwic3RhdGVcIjpcIkdlc3Rpb25hclBsYW5pbGxhc0Zhcm1hY2lhc1wiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwib3BjaW9uZXNcIjp7fSxcInZhcmlhYmxlc1wiOnt9LFwiZXNQYWRyZVwiOmZhbHNlLFwiYWxpYXNcIjpudWxsfSxcIkFkbWluaXN0cmFjaW9uTW9kdWxvc1wiOntcImlkXCI6XCJ1c3VhcmlvX21vZHVsb18zXCIsXCJwYXJlbnRcIjoyLFwibm9tYnJlXCI6XCJNb2R1bG9zXCIsXCJzdGF0ZVwiOlwiQWRtaW5pc3RyYWNpb25Nb2R1bG9zXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJvcGNpb25lc1wiOnt9LFwidmFyaWFibGVzXCI6e30sXCJlc1BhZHJlXCI6ZmFsc2UsXCJhbGlhc1wiOm51bGx9LFwiTGlzdGFyUm9sZXNcIjp7XCJpZFwiOlwidXN1YXJpb19tb2R1bG9fNVwiLFwicGFyZW50XCI6NCxcIm5vbWJyZVwiOlwiUm9sZXNcIixcInN0YXRlXCI6XCJMaXN0YXJSb2xlc1wiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwib3BjaW9uZXNcIjp7fSxcInZhcmlhYmxlc1wiOnt9LFwiZXNQYWRyZVwiOmZhbHNlLFwiYWxpYXNcIjpudWxsfSxcIkxpc3RhclVzdWFyaW9zXCI6e1wiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzdcIixcInBhcmVudFwiOjYsXCJub21icmVcIjpcIlVzdWFyaW9zXCIsXCJzdGF0ZVwiOlwiTGlzdGFyVXN1YXJpb3NcIixcImljb25cIjpcImdseXBoaWNvbiBnbHlwaGljb24tbGlzdC1hbHRcIixcIm9wY2lvbmVzXCI6e30sXCJ2YXJpYWJsZXNcIjp7fSxcImVzUGFkcmVcIjpmYWxzZSxcImFsaWFzXCI6bnVsbH0sXCJHZXN0aW9uYXJQbGFuaWxsYXNcIjp7XCJpZFwiOlwidXN1YXJpb19tb2R1bG9fMTRcIixcInBhcmVudFwiOjEzLFwibm9tYnJlXCI6XCJHZXN0aW9uYXIgUGxhbmlsbGFzXCIsXCJzdGF0ZVwiOlwiR2VzdGlvbmFyUGxhbmlsbGFzXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJvcGNpb25lc1wiOnt9LFwidmFyaWFibGVzXCI6e30sXCJlc1BhZHJlXCI6ZmFsc2UsXCJhbGlhc1wiOm51bGx9LFwiTGlzdGFyUmVjZXBjaW9uZXNcIjp7XCJpZFwiOlwidXN1YXJpb19tb2R1bG9fMjRcIixcInBhcmVudFwiOjIyLFwibm9tYnJlXCI6XCJSZWNlcGNpb24gTWVyY2FuY2lhXCIsXCJzdGF0ZVwiOlwiTGlzdGFyUmVjZXBjaW9uZXNcIixcImljb25cIjpcImdseXBoaWNvbiBnbHlwaGljb24tbGlzdC1hbHRcIixcIm9wY2lvbmVzXCI6e30sXCJ2YXJpYWJsZXNcIjp7fSxcImVzUGFkcmVcIjpmYWxzZSxcImFsaWFzXCI6bnVsbH0sXCJPcGVyYXJpb3NCb2RlZ2FcIjp7XCJpZFwiOlwidXN1YXJpb19tb2R1bG9fMTdcIixcInBhcmVudFwiOjEsXCJub21icmVcIjpcIk9wZXJhcmlvcyBCb2RlZ2FcIixcInN0YXRlXCI6XCJPcGVyYXJpb3NCb2RlZ2FcIixcImljb25cIjpcImdseXBoaWNvbiBnbHlwaGljb24tbGlzdC1hbHRcIixcIm9wY2lvbmVzXCI6e1wic3dfbW9kaWZpY2FyX29yZGVuXCI6ZmFsc2V9LFwidmFyaWFibGVzXCI6e30sXCJlc1BhZHJlXCI6ZmFsc2UsXCJhbGlhc1wiOm51bGx9LFwiQ29uc3VsdGFyRXhpc3RlbmNpYXNcIjp7XCJpZFwiOlwidXN1YXJpb19tb2R1bG9fMTlcIixcInBhcmVudFwiOjE4LFwibm9tYnJlXCI6XCJDb25zdWx0YXIgRXhpc3RlbmNpYXNcIixcInN0YXRlXCI6XCJDb25zdWx0YXJFeGlzdGVuY2lhc1wiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwib3BjaW9uZXNcIjp7fSxcInZhcmlhYmxlc1wiOnt9LFwiZXNQYWRyZVwiOmZhbHNlLFwiYWxpYXNcIjpudWxsfSxcIlNlcGFyYWNpb25QZWRpZG9zXCI6e1wiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzI1XCIsXCJwYXJlbnRcIjo4LFwibm9tYnJlXCI6XCJTZXBhcmFjaW9uIFBlZGlkb3NcIixcInN0YXRlXCI6XCJTZXBhcmFjaW9uUGVkaWRvc1wiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwib3BjaW9uZXNcIjp7fSxcInZhcmlhYmxlc1wiOnt9LFwiZXNQYWRyZVwiOmZhbHNlLFwiYWxpYXNcIjpudWxsfSxcIkxpc3Rhck9yZGVuZXNcIjp7XCJpZFwiOlwidXN1YXJpb19tb2R1bG9fMjNcIixcInBhcmVudFwiOjIyLFwibm9tYnJlXCI6XCJPcmRlbmVzIGRlIENvbXByYXNcIixcInN0YXRlXCI6XCJMaXN0YXJPcmRlbmVzXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJvcGNpb25lc1wiOntcInN3X21vZGlmaWNhcl9vcmRlblwiOnRydWUsXCJzd19ibG9xdWVhcl9vcmRlblwiOnRydWUsXCJzd19zdWJpcl9vcmRlbmVzX21hc2l2YXNcIjp0cnVlfSxcInZhcmlhYmxlc1wiOnt9LFwiZXNQYWRyZVwiOmZhbHNlLFwiYWxpYXNcIjpcIm9yZGVuZXNfZGVfY29tcHJhc1wifSxcIkRyQXJpYXNcIjp7XCJpZFwiOlwidXN1YXJpb19tb2R1bG9fMzFcIixcInBhcmVudFwiOjMwLFwibm9tYnJlXCI6XCJEciBBcmlhc1wiLFwic3RhdGVcIjpcIkRyQXJpYXNcIixcImljb25cIjpcImdseXBoaWNvbiBnbHlwaGljb24tbGlzdC1hbHRcIixcIm9wY2lvbmVzXCI6e30sXCJ2YXJpYWJsZXNcIjp7fSxcImVzUGFkcmVcIjpmYWxzZSxcImFsaWFzXCI6XCJkcl9hcmlhc1wifSxcIkxpc3RhclByb2R1Y3Rvc1wiOntcImlkXCI6XCJ1c3VhcmlvX21vZHVsb18yMFwiLFwicGFyZW50XCI6MTgsXCJub21icmVcIjpcIk1vdmltaWVudG9zXCIsXCJzdGF0ZVwiOlwiTGlzdGFyUHJvZHVjdG9zXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJvcGNpb25lc1wiOntcInN3X3Zlcl9jb3N0b1wiOnRydWUsXCJzd19jb3N0b191bHRpbWFfY29tcHJhXCI6dHJ1ZSxcInN3X2NwXCI6dHJ1ZSxcInN3X21vZGlmaWNhcl9leGlzdGVuY2lhc1wiOnRydWV9LFwidmFyaWFibGVzXCI6e30sXCJlc1BhZHJlXCI6ZmFsc2UsXCJhbGlhc1wiOm51bGx9LFwiRGlzcGVuc2FjaW9uSGNcIjp7XCJpZFwiOlwidXN1YXJpb19tb2R1bG9fMzNcIixcInBhcmVudFwiOjMyLFwibm9tYnJlXCI6XCJEaXNwZW5zYXIgRm9ybXVsYXNcIixcInN0YXRlXCI6XCJEaXNwZW5zYWNpb25IY1wiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwib3BjaW9uZXNcIjp7XCJzd19hanVzdGFyX2VudHJlZ2FfZm9ybXVsYVwiOnRydWUsXCJzd19wcml2aWxlZ2lvX2F1dG9yaXphcl9jb25mcm9udGFkb1wiOnRydWUsXCJzd19kZXZvbHVjaW9uX2Rlc3BhY2hhZG9cIjp0cnVlLFwic3dfY2FtYmlvX2NvZGlnb19wZW5kaWVudGVcIjp0cnVlfSxcInZhcmlhYmxlc1wiOntcIlRyYW5zY3Vyc29EaWFzUGVybWl0aXJEZXZvbHVjaW9uXCI6XCIxXCJ9LFwiZXNQYWRyZVwiOmZhbHNlLFwiYWxpYXNcIjpcImRpc3BlbnNhcl9mb3JtdWxhc1wifSxcIkF1dG9yaXphY2lvbmVzUHJvZHVjdG9zXCI6e1wiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzI5XCIsXCJwYXJlbnRcIjoyOCxcIm5vbWJyZVwiOlwiUHJvZHVjdG9zIEVuIFBlZGlkb3NcIixcInN0YXRlXCI6XCJBdXRvcml6YWNpb25lc1Byb2R1Y3Rvc1wiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwib3BjaW9uZXNcIjp7XCJzd19jYW1iaWFyX2VzdGFkb1wiOnRydWUsXCJzd192ZXJfbm90aWZpY2FjaW9uZXNcIjp0cnVlfSxcInZhcmlhYmxlc1wiOnt9LFwiZXNQYWRyZVwiOmZhbHNlLFwiYWxpYXNcIjpcInByb2R1Y3Rvc19lbl9wZWRpZG9zXCJ9LFwiQXNpZ25hclBlZGlkb3NcIjp7XCJpZFwiOlwidXN1YXJpb19tb2R1bG9fOVwiLFwicGFyZW50XCI6OCxcIm5vbWJyZVwiOlwiQXNpZ25hY2lvbiBQZWRpZG9zXCIsXCJzdGF0ZVwiOlwiQXNpZ25hclBlZGlkb3NcIixcImljb25cIjpcImdseXBoaWNvbiBnbHlwaGljb24tbGlzdC1hbHRcIixcIm9wY2lvbmVzXCI6e1wic3dfcGVybWlzb19jYW1iaWFyX2VzdGFkb19hc2lnbmFjaW9uXCI6dHJ1ZX0sXCJ2YXJpYWJsZXNcIjp7fSxcImVzUGFkcmVcIjpmYWxzZSxcImFsaWFzXCI6bnVsbH0sXCJTaXNtZWRcIjp7XCJpZFwiOlwidXN1YXJpb19tb2R1bG9fNjhcIixcInBhcmVudFwiOjMwLFwibm9tYnJlXCI6XCJTaXNtZWRcIixcInN0YXRlXCI6XCJTaXNtZWRcIixcImljb25cIjpcImdseXBoaWNvbiBnbHlwaGljb24tbGlzdC1hbHRcIixcIm9wY2lvbmVzXCI6e30sXCJ2YXJpYWJsZXNcIjp7fSxcImVzUGFkcmVcIjpmYWxzZSxcImFsaWFzXCI6XCJzaXNtZWRcIn0sXCJIb21vbG9nYWNpb25Qcm9kdWN0b3NcIjp7XCJpZFwiOlwidXN1YXJpb19tb2R1bG9fMzZcIixcInBhcmVudFwiOjE4LFwibm9tYnJlXCI6XCJIb21vbG9nYWNpb24gcHJvZHVjdG9zXCIsXCJzdGF0ZVwiOlwiSG9tb2xvZ2FjaW9uUHJvZHVjdG9zXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJvcGNpb25lc1wiOnt9LFwidmFyaWFibGVzXCI6e30sXCJlc1BhZHJlXCI6ZmFsc2UsXCJhbGlhc1wiOlwiaG9tb2xvZ2FjaW9uX3Byb2R1Y3Rvc1wifSxcIlJvdGFjaW9uZXNcIjp7XCJpZFwiOlwidXN1YXJpb19tb2R1bG9fNTNcIixcInBhcmVudFwiOjMwLFwibm9tYnJlXCI6XCJSb3RhY2lvbmVzXCIsXCJzdGF0ZVwiOlwiUm90YWNpb25lc1wiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwib3BjaW9uZXNcIjp7fSxcInZhcmlhYmxlc1wiOnt9LFwiZXNQYWRyZVwiOmZhbHNlLFwiYWxpYXNcIjpcInJvdGFjaW9uZXNcIn0sXCJUdXRvcmlhbGVzXCI6e1wiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzM4XCIsXCJwYXJlbnRcIjozNyxcIm5vbWJyZVwiOlwiVmlkZW9UdXRvcmlhbGVzXCIsXCJzdGF0ZVwiOlwiVHV0b3JpYWxlc1wiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwib3BjaW9uZXNcIjp7XCJzd19jcmVhcl90dXRvcmlhbFwiOnRydWV9LFwidmFyaWFibGVzXCI6e30sXCJlc1BhZHJlXCI6ZmFsc2UsXCJhbGlhc1wiOlwidmlkZW90dXRvcmlhbGVzXCJ9LFwiRG9jdW1lbnRvc0JvZGVnYXNcIjp7XCJpZFwiOlwidXN1YXJpb19tb2R1bG9fNDBcIixcInBhcmVudFwiOjM5LFwibm9tYnJlXCI6XCJEb2N1bWVudG9zIGRlIGJvZGVnYVwiLFwic3RhdGVcIjpcIkRvY3VtZW50b3NCb2RlZ2FzXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWZpbGVcIixcIm9wY2lvbmVzXCI6e30sXCJ2YXJpYWJsZXNcIjp7fSxcImVzUGFkcmVcIjpmYWxzZSxcImFsaWFzXCI6XCJkb2N1bWVudG9zX2RlX2JvZGVnYVwifSxcIkRlc3BhY2hvXCI6e1wiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzQzXCIsXCJwYXJlbnRcIjo0MSxcIm5vbWJyZVwiOlwiQ2xpZW50ZXNcIixcInN0YXRlXCI6XCJEZXNwYWNob1wiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwib3BjaW9uZXNcIjp7fSxcInZhcmlhYmxlc1wiOnt9LFwiZXNQYWRyZVwiOmZhbHNlLFwiYWxpYXNcIjpcImNsaWVudGVzXCJ9LFwiRmFjdHVyYWNpb25Qcm92ZWVkb3Jlc1wiOntcImlkXCI6XCJ1c3VhcmlvX21vZHVsb180NFwiLFwicGFyZW50XCI6NDEsXCJub21icmVcIjpcIlByb3ZlZWRvcmVzXCIsXCJzdGF0ZVwiOlwiRmFjdHVyYWNpb25Qcm92ZWVkb3Jlc1wiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwib3BjaW9uZXNcIjp7fSxcInZhcmlhYmxlc1wiOnt9LFwiZXNQYWRyZVwiOmZhbHNlLFwiYWxpYXNcIjpcInByb3ZlZWRvcmVzXCJ9LFwiTGlzdGFyUGVkaWRvc0NsaWVudGVzXCI6e1wiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzEwXCIsXCJwYXJlbnRcIjo4LFwibm9tYnJlXCI6XCJQZWRpZG9zIENsaWVudGVzXCIsXCJzdGF0ZVwiOlwiTGlzdGFyUGVkaWRvc0NsaWVudGVzXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJvcGNpb25lc1wiOntcInN3X21vZGlmaWNhcl9wZWRpZG9cIjp0cnVlLFwic3dfbW9kaWZpY2FyX2VzdGFkb19jb3RpemFjaW9uXCI6dHJ1ZSxcInN3X2Vudmlhcl9lbWFpbF9wZWRpZG9zXCI6dHJ1ZSxcInN3X3JlcG9ydGVfcGVkaWRvc1wiOnRydWUsXCJzd19vYnNlcnZhY2lvbl9jYXJ0ZXJhX3BlZGlkb3NcIjp0cnVlLFwic3dfdmlzdWFsaXphcl9wZWRpZG9cIjp0cnVlLFwic3dfY3JlYXJfcGVkaWRvXCI6dHJ1ZSxcInN3X21vZGlmaWNhcl9jb3RpemFjaW9uXCI6dHJ1ZSxcInN3X2Vudmlhcl9lbWFpbF9jb3RpemFjaW9uZXNcIjp0cnVlLFwic3dfcmVwb3J0ZV9jb3RpemFjaW9uZXNcIjp0cnVlLFwic3dfb2JzZXJ2YWNpb25fY2FydGVyYV9jb3RpemFjaW9uZXNcIjp0cnVlLFwic3dfdmlzdWFsaXphcl9jb3RpemFjaW9uXCI6dHJ1ZSxcInN3X2NyZWFyX2NvdGl6YWNpb25cIjp0cnVlLFwic3dfbm90aWZpY2FyX2Fwcm9iYWNpb25cIjp0cnVlLFwic3dfY29uc3VsdGFyX2xvZ3NcIjp0cnVlLFwic3dfYW51bGFjaW9uX3BlZGlkb3NfY2xpZW50ZXNcIjp0cnVlfSxcInZhcmlhYmxlc1wiOntcIkNsaWVudGVzZmFybWFjaWFjb3NtaXRldFwiOlwiTklULTg5MDMwNzIwMCxOSVQtODAwNDAwMzAwLENDLTExNDM4NTQxMzMsQ0MtODgyNDQzNzBcIn0sXCJlc1BhZHJlXCI6ZmFsc2UsXCJhbGlhc1wiOm51bGx9LFwiTGlzdGFyQXV0b3JpemFjaW9uZXNcIjp7XCJpZFwiOlwidXN1YXJpb19tb2R1bG9fNDVcIixcInBhcmVudFwiOjIyLFwibm9tYnJlXCI6XCJBdXRvcml6YWNpb24gQ29tcHJhc1wiLFwic3RhdGVcIjpcIkxpc3RhckF1dG9yaXphY2lvbmVzXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJvcGNpb25lc1wiOnt9LFwidmFyaWFibGVzXCI6e30sXCJlc1BhZHJlXCI6ZmFsc2UsXCJhbGlhc1wiOlwiYXV0b3JpemFjaW9uX2NvbXByYXNcIn0sXCJDYWphR2VuZXJhbFwiOntcImlkXCI6XCJ1c3VhcmlvX21vZHVsb180MlwiLFwicGFyZW50XCI6NDEsXCJub21icmVcIjpcIkNhamEgR2VuZXJhbFwiLFwic3RhdGVcIjpcIkNhamFHZW5lcmFsXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJvcGNpb25lc1wiOnt9LFwidmFyaWFibGVzXCI6e30sXCJlc1BhZHJlXCI6ZmFsc2UsXCJhbGlhc1wiOlwiY2FqYV9nZW5lcmFsXCJ9LFwiTG9nc1wiOntcImlkXCI6XCJ1c3VhcmlvX21vZHVsb180N1wiLFwicGFyZW50XCI6NDYsXCJub21icmVcIjpcIkxvZ3NcIixcInN0YXRlXCI6XCJMb2dzXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJvcGNpb25lc1wiOnt9LFwidmFyaWFibGVzXCI6e30sXCJlc1BhZHJlXCI6ZmFsc2UsXCJhbGlhc1wiOlwibG9nc1wifSxcIlNpc3RlbWFcIjp7XCJpZFwiOlwidXN1YXJpb19tb2R1bG9fNDhcIixcInBhcmVudFwiOjQ2LFwibm9tYnJlXCI6XCJNb25pdG9yZW9cIixcInN0YXRlXCI6XCJTaXN0ZW1hXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJvcGNpb25lc1wiOnt9LFwidmFyaWFibGVzXCI6e30sXCJlc1BhZHJlXCI6ZmFsc2UsXCJhbGlhc1wiOlwibW9uaXRvcmVvXCJ9LFwiTW92aWxcIjp7XCJpZFwiOlwidXN1YXJpb19tb2R1bG9fNTVcIixcInBhcmVudFwiOjQ2LFwibm9tYnJlXCI6XCJNb3ZpbFwiLFwic3RhdGVcIjpcIk1vdmlsXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJvcGNpb25lc1wiOnt9LFwidmFyaWFibGVzXCI6e30sXCJlc1BhZHJlXCI6ZmFsc2UsXCJhbGlhc1wiOlwibW92aWxcIn0sXCJGb3JtdWxhY2lvbkV4dGVybmFcIjp7XCJpZFwiOlwidXN1YXJpb19tb2R1bG9fNTJcIixcInBhcmVudFwiOjMyLFwibm9tYnJlXCI6XCJGb3JtdWxhY2lvbiBFeHRlcm5hXCIsXCJzdGF0ZVwiOlwiRm9ybXVsYWNpb25FeHRlcm5hXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJvcGNpb25lc1wiOnt9LFwidmFyaWFibGVzXCI6e30sXCJlc1BhZHJlXCI6ZmFsc2UsXCJhbGlhc1wiOlwiZm9ybXVsYWNpb25fZXh0ZXJuYVwifSxcIk5vdGFzUHJvdmVlZG9yZXNcIjp7XCJpZFwiOlwidXN1YXJpb19tb2R1bG9fNjJcIixcInBhcmVudFwiOjQxLFwibm9tYnJlXCI6XCJOb3RhcyBQcm92ZWVkb3Jlc1wiLFwic3RhdGVcIjpcIk5vdGFzUHJvdmVlZG9yZXNcIixcImljb25cIjpcImdseXBoaWNvbiBnbHlwaGljb24tbGlzdC1hbHRcIixcIm9wY2lvbmVzXCI6e30sXCJ2YXJpYWJsZXNcIjp7fSxcImVzUGFkcmVcIjpmYWxzZSxcImFsaWFzXCI6XCJub3Rhc19wcm92ZWVkb3Jlc1wifSxcIk5vdGFzXCI6e1wiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzU0XCIsXCJwYXJlbnRcIjo0MSxcIm5vbWJyZVwiOlwiTm90YXNcIixcInN0YXRlXCI6XCJOb3Rhc1wiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwib3BjaW9uZXNcIjp7fSxcInZhcmlhYmxlc1wiOnt9LFwiZXNQYWRyZVwiOmZhbHNlLFwiYWxpYXNcIjpcIm5vdGFzXCJ9LFwiR2VzdGlvblJvdGFjaW9uZXNcIjp7XCJpZFwiOlwidXN1YXJpb19tb2R1bG9fNTdcIixcInBhcmVudFwiOjU2LFwibm9tYnJlXCI6XCJSZWdpc3Ryb1wiLFwic3RhdGVcIjpcIkdlc3Rpb25Sb3RhY2lvbmVzXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJvcGNpb25lc1wiOnt9LFwidmFyaWFibGVzXCI6e30sXCJlc1BhZHJlXCI6ZmFsc2UsXCJhbGlhc1wiOlwicmVnaXN0cm9cIn0sXCJTaW5jcm9uaXphY2lvbkRvY3VtZW50b3NcIjp7XCJpZFwiOlwidXN1YXJpb19tb2R1bG9fNjBcIixcInBhcmVudFwiOjU4LFwibm9tYnJlXCI6XCJTaW5jcm9uaXphY2lvbiBEb2NcIixcInN0YXRlXCI6XCJTaW5jcm9uaXphY2lvbkRvY3VtZW50b3NcIixcImljb25cIjpcImdseXBoaWNvbiBnbHlwaGljb24tbGlzdC1hbHRcIixcIm9wY2lvbmVzXCI6e30sXCJ2YXJpYWJsZXNcIjp7fSxcImVzUGFkcmVcIjpmYWxzZSxcImFsaWFzXCI6XCJzaW5jcm9uaXphY2lvbl9kb2NcIn0sXCJBc2lnbmFjaW9uQ3VlbnRhc1wiOntcImlkXCI6XCJ1c3VhcmlvX21vZHVsb181OVwiLFwicGFyZW50XCI6NTgsXCJub21icmVcIjpcIkFzaWduYWNpb24gZGUgQ3VlbnRhc1wiLFwic3RhdGVcIjpcIkFzaWduYWNpb25DdWVudGFzXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJvcGNpb25lc1wiOnt9LFwidmFyaWFibGVzXCI6e30sXCJlc1BhZHJlXCI6ZmFsc2UsXCJhbGlhc1wiOlwiYXNpZ25hY2lvbl9kZV9jdWVudGFzXCJ9LFwiVmFsaWRhY2lvbkVncmVzb3NcIjp7XCJpZFwiOlwidXN1YXJpb19tb2R1bG9fMjdcIixcInBhcmVudFwiOjI2LFwibm9tYnJlXCI6XCJWYWxpZGFjaW9uIEVncmVzb3NcIixcInN0YXRlXCI6XCJWYWxpZGFjaW9uRWdyZXNvc1wiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwib3BjaW9uZXNcIjp7fSxcInZhcmlhYmxlc1wiOnt9LFwiZXNQYWRyZVwiOmZhbHNlLFwiYWxpYXNcIjpudWxsfSxcIkVudHJhZGFTYWxpZGFcIjp7XCJpZFwiOlwidXN1YXJpb19tb2R1bG9fNjFcIixcInBhcmVudFwiOjI2LFwibm9tYnJlXCI6XCJSZWdpc3RybyBFbnRyYWRhIHkgU2FsaWRhXCIsXCJzdGF0ZVwiOlwiRW50cmFkYVNhbGlkYVwiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwib3BjaW9uZXNcIjp7fSxcInZhcmlhYmxlc1wiOnt9LFwiZXNQYWRyZVwiOmZhbHNlLFwiYWxpYXNcIjpcInJlZ2lzdHJvX2VudHJhZGFfeV9zYWxpZGFcIn0sXCJQYXJhbWV0cml6YWNpb25Qcm9kdWN0b3NDbGllbnRlc1wiOntcImlkXCI6XCJ1c3VhcmlvX21vZHVsb182M1wiLFwicGFyZW50XCI6OCxcIm5vbWJyZVwiOlwiUGFyYW1ldHJpemFjaW9uIFByb2R1Y3RvcyBDbGllbnRlc1wiLFwic3RhdGVcIjpcIlBhcmFtZXRyaXphY2lvblByb2R1Y3Rvc0NsaWVudGVzXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJvcGNpb25lc1wiOntcInN3X3Blcm1pc29fY2FtYmlhcl9lc3RhZG9fY29udHJhdG9cIjp0cnVlLFwic3dfcGVybWlzb19tb2RpZmljYXJfcHJvZHVjdG9zX2NvbnRyYXRvc1wiOnRydWUsXCJzd19wZXJtaXNvX2NyZWFyX2NvbnRyYXRvXCI6dHJ1ZSxcInN3X2JvdG9uX2F1dG9yaXphcl9jYXJ0ZXJhXCI6dHJ1ZSxcInN3X3Blcm1pc29fYWN0dWFsaXphcl9jb250cmF0b1wiOnRydWUsXCJzd19wZXJtaXNvX2FncmVnYXJfcHJvZHVjdG9zX2NvbnRyYXRvXCI6dHJ1ZX0sXCJ2YXJpYWJsZXNcIjp7fSxcImVzUGFkcmVcIjpmYWxzZSxcImFsaWFzXCI6XCJwYXJhbWV0cml6YWNpb25fcHJvZHVjdG9zX2NsaWVudGVzXCJ9LFwiQXVkaXRvcmlhQ29udHJhdG9zXCI6e1wiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzY1XCIsXCJwYXJlbnRcIjo2NCxcIm5vbWJyZVwiOlwiQXVkaXRvcmlhIENvbnRyYXRvc1wiLFwic3RhdGVcIjpcIkF1ZGl0b3JpYUNvbnRyYXRvc1wiLFwiaWNvblwiOlwiZ2x5cGhpY29uIGdseXBoaWNvbi1saXN0LWFsdFwiLFwib3BjaW9uZXNcIjp7fSxcInZhcmlhYmxlc1wiOnt9LFwiZXNQYWRyZVwiOmZhbHNlLFwiYWxpYXNcIjpcImF1ZGl0b3JpYV9jb250cmF0b3NcIn0sXCJHZXN0aW9uYXJNZW5zYWplc1wiOntcImlkXCI6XCJ1c3VhcmlvX21vZHVsb182N1wiLFwicGFyZW50XCI6NjYsXCJub21icmVcIjpcIkdlc3Rpb25hciBNZW5zYWplc1wiLFwic3RhdGVcIjpcIkdlc3Rpb25hck1lbnNhamVzXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJvcGNpb25lc1wiOnt9LFwidmFyaWFibGVzXCI6e30sXCJlc1BhZHJlXCI6ZmFsc2UsXCJhbGlhc1wiOlwiZ2VzdGlvbmFyX21lbnNhamVzXCJ9LFwiQ2hhdER1c29mdFwiOntcImlkXCI6XCJ1c3VhcmlvX21vZHVsb18zNVwiLFwicGFyZW50XCI6MzQsXCJub21icmVcIjpcIkNvbmZpZ3VyYWNpb24gQ2hhdFwiLFwic3RhdGVcIjpcIkNoYXREdXNvZnRcIixcImljb25cIjpcImdseXBoaWNvbiBnbHlwaGljb24tZmlsZVwiLFwib3BjaW9uZXNcIjp7XCJzd19ndWFyZGFyX2dydXBvXCI6dHJ1ZSxcInN3X2d1YXJkYXJfY29udmVyc2FjaW9uXCI6dHJ1ZSxcInN3X2NvbnZlcnNhY2lvbl9pbmRpdmlkdWFsXCI6dHJ1ZX0sXCJ2YXJpYWJsZXNcIjp7fSxcImVzUGFkcmVcIjpmYWxzZSxcImFsaWFzXCI6XCJjb25maWd1cmFjaW9uX2NoYXRcIn19LFwiZW1wcmVzYXNGYXJtYWNpYXNcIjpbe1wibm9tYnJlXCI6XCJCT0RFR0EgQk9HT1RBIE1FRElQT0xcIixcImNvZGlnb1wiOlwiOTlcIixcImNlbnRyb3NVdGlsaWRhZFwiOlt7XCJub21icmVcIjpcIlBPUEFZQU4gTURQT0xcIixcImNvZGlnb1wiOlwiODFcIixcImJvZGVnYXNcIjpbe1wibm9tYnJlXCI6XCJQT1BBWUFOIE1EUE9MXCIsXCJjb2RpZ29cIjpcIjgxXCIsXCJlc3RhZG9cIjpmYWxzZX1dLFwiZXN0YWRvXCI6ZmFsc2UsXCJlbXByZXNhSWRcIjpcIjk5XCIsXCJub21icmVFbXByZXNhXCI6XCJCT0RFR0EgQk9HT1RBIE1FRElQT0xcIn0se1wibm9tYnJlXCI6XCJGQVRJTUEgTURQT0xcIixcImNvZGlnb1wiOlwiNzhcIixcImJvZGVnYXNcIjpbe1wibm9tYnJlXCI6XCJGQVRJTUFcIixcImNvZGlnb1wiOlwiNzhcIixcImVzdGFkb1wiOmZhbHNlfV0sXCJlc3RhZG9cIjpmYWxzZSxcImVtcHJlc2FJZFwiOlwiOTlcIixcIm5vbWJyZUVtcHJlc2FcIjpcIkJPREVHQSBCT0dPVEEgTUVESVBPTFwifSx7XCJub21icmVcIjpcIkJPREVHQSBCT0dPVEEgTUVESVBPTFwiLFwiY29kaWdvXCI6XCIyIFwiLFwiYm9kZWdhc1wiOlt7XCJub21icmVcIjpcIkJPREVHQSBCT0dPVEEgTUVESVBPTFwiLFwiY29kaWdvXCI6XCI5OVwiLFwiZXN0YWRvXCI6ZmFsc2V9XSxcImVzdGFkb1wiOmZhbHNlLFwiZW1wcmVzYUlkXCI6XCI5OVwiLFwibm9tYnJlRW1wcmVzYVwiOlwiQk9ERUdBIEJPR09UQSBNRURJUE9MXCJ9LHtcIm5vbWJyZVwiOlwiVFVMVUEgTURQT0xcIixcImNvZGlnb1wiOlwiODVcIixcImJvZGVnYXNcIjpbe1wibm9tYnJlXCI6XCJUVUxVQSBNRFBPTFwiLFwiY29kaWdvXCI6XCI4NVwiLFwiZXN0YWRvXCI6ZmFsc2V9XSxcImVzdGFkb1wiOmZhbHNlLFwiZW1wcmVzYUlkXCI6XCI5OVwiLFwibm9tYnJlRW1wcmVzYVwiOlwiQk9ERUdBIEJPR09UQSBNRURJUE9MXCJ9LHtcIm5vbWJyZVwiOlwiQlFVSUxMQSBNRURJUE9MXCIsXCJjb2RpZ29cIjpcIkg5XCIsXCJib2RlZ2FzXCI6W3tcIm5vbWJyZVwiOlwiQlFVSUxMQSBNRURJUE9MXCIsXCJjb2RpZ29cIjpcIkg5XCIsXCJlc3RhZG9cIjpmYWxzZX1dLFwiZXN0YWRvXCI6ZmFsc2UsXCJlbXByZXNhSWRcIjpcIjk5XCIsXCJub21icmVFbXByZXNhXCI6XCJCT0RFR0EgQk9HT1RBIE1FRElQT0xcIn0se1wibm9tYnJlXCI6XCJCT0RFR0EuQlFVSUxMQSBNRFBPTFwiLFwiY29kaWdvXCI6XCI5N1wiLFwiYm9kZWdhc1wiOlt7XCJub21icmVcIjpcIkJPREVHQS5CUVVJTExBIE1EUE9MXCIsXCJjb2RpZ29cIjpcIjk3XCIsXCJlc3RhZG9cIjpmYWxzZX1dLFwiZXN0YWRvXCI6ZmFsc2UsXCJlbXByZXNhSWRcIjpcIjk5XCIsXCJub21icmVFbXByZXNhXCI6XCJCT0RFR0EgQk9HT1RBIE1FRElQT0xcIn1dfSx7XCJub21icmVcIjpcIkZBUk1BQ0lBUyBEVUFOQVwiLFwiY29kaWdvXCI6XCJGRFwiLFwiY2VudHJvc1V0aWxpZGFkXCI6W3tcIm5vbWJyZVwiOlwiVklUUklOQSBDQUxBUkNBXCIsXCJjb2RpZ29cIjpcIjM3XCIsXCJib2RlZ2FzXCI6W3tcIm5vbWJyZVwiOlwiQ0FMQVJDQVwiLFwiY29kaWdvXCI6XCIzN1wiLFwiZXN0YWRvXCI6ZmFsc2V9XSxcImVzdGFkb1wiOmZhbHNlLFwiZW1wcmVzYUlkXCI6XCJGRFwiLFwibm9tYnJlRW1wcmVzYVwiOlwiRkFSTUFDSUFTIERVQU5BXCJ9LHtcIm5vbWJyZVwiOlwiUE9QQVlBTlwiLFwiY29kaWdvXCI6XCIxOFwiLFwiYm9kZWdhc1wiOlt7XCJub21icmVcIjpcIlBPUEFZQU5cIixcImNvZGlnb1wiOlwiMThcIixcImVzdGFkb1wiOmZhbHNlfV0sXCJlc3RhZG9cIjpmYWxzZSxcImVtcHJlc2FJZFwiOlwiRkRcIixcIm5vbWJyZUVtcHJlc2FcIjpcIkZBUk1BQ0lBUyBEVUFOQVwifSx7XCJub21icmVcIjpcIkNISU5DSElOQVwiLFwiY29kaWdvXCI6XCI3MlwiLFwiYm9kZWdhc1wiOlt7XCJub21icmVcIjpcIkNISU5DSElOQVwiLFwiY29kaWdvXCI6XCI3MlwiLFwiZXN0YWRvXCI6ZmFsc2V9XSxcImVzdGFkb1wiOmZhbHNlLFwiZW1wcmVzYUlkXCI6XCJGRFwiLFwibm9tYnJlRW1wcmVzYVwiOlwiRkFSTUFDSUFTIERVQU5BXCJ9LHtcIm5vbWJyZVwiOlwiVklUUklOQSBMQSBVTklPTiBWQUxMRVwiLFwiY29kaWdvXCI6XCI0NFwiLFwiYm9kZWdhc1wiOlt7XCJub21icmVcIjpcIlZJVFJJTkEgTEEgVU5JT05cIixcImNvZGlnb1wiOlwiNDRcIixcImVzdGFkb1wiOmZhbHNlfV0sXCJlc3RhZG9cIjpmYWxzZSxcImVtcHJlc2FJZFwiOlwiRkRcIixcIm5vbWJyZUVtcHJlc2FcIjpcIkZBUk1BQ0lBUyBEVUFOQVwifSx7XCJub21icmVcIjpcIkRPUkFEQVwiLFwiY29kaWdvXCI6XCI2OVwiLFwiYm9kZWdhc1wiOlt7XCJub21icmVcIjpcIkRPUkFEQVwiLFwiY29kaWdvXCI6XCI2OVwiLFwiZXN0YWRvXCI6ZmFsc2V9XSxcImVzdGFkb1wiOmZhbHNlLFwiZW1wcmVzYUlkXCI6XCJGRFwiLFwibm9tYnJlRW1wcmVzYVwiOlwiRkFSTUFDSUFTIERVQU5BXCJ9LHtcIm5vbWJyZVwiOlwiU0VOQSBTQUxPTUlBXCIsXCJjb2RpZ29cIjpcIjc4XCIsXCJib2RlZ2FzXCI6W3tcIm5vbWJyZVwiOlwiU0VOQSBTQUxPTUlBXCIsXCJjb2RpZ29cIjpcIjc4XCIsXCJlc3RhZG9cIjpmYWxzZX1dLFwiZXN0YWRvXCI6ZmFsc2UsXCJlbXByZXNhSWRcIjpcIkZEXCIsXCJub21icmVFbXByZXNhXCI6XCJGQVJNQUNJQVMgRFVBTkFcIn0se1wibm9tYnJlXCI6XCJDQUlDRURPTklBXCIsXCJjb2RpZ29cIjpcIjIxXCIsXCJib2RlZ2FzXCI6W3tcIm5vbWJyZVwiOlwiQ0FJQ0VET05JQVwiLFwiY29kaWdvXCI6XCIyMVwiLFwiZXN0YWRvXCI6ZmFsc2V9XSxcImVzdGFkb1wiOmZhbHNlLFwiZW1wcmVzYUlkXCI6XCJGRFwiLFwibm9tYnJlRW1wcmVzYVwiOlwiRkFSTUFDSUFTIERVQU5BXCJ9LHtcIm5vbWJyZVwiOlwiQk9TUVVFIFB5UFwiLFwiY29kaWdvXCI6XCI3NlwiLFwiYm9kZWdhc1wiOlt7XCJub21icmVcIjpcIkJPU1FVRSBQIFkgUFwiLFwiY29kaWdvXCI6XCI3NlwiLFwiZXN0YWRvXCI6ZmFsc2V9XSxcImVzdGFkb1wiOmZhbHNlLFwiZW1wcmVzYUlkXCI6XCJGRFwiLFwibm9tYnJlRW1wcmVzYVwiOlwiRkFSTUFDSUFTIERVQU5BXCJ9LHtcIm5vbWJyZVwiOlwiVklUUklOQSBQSUVOREFNT1wiLFwiY29kaWdvXCI6XCI0NlwiLFwiYm9kZWdhc1wiOlt7XCJub21icmVcIjpcIlZJVFJJTkEgUElFTkRBTU9cIixcImNvZGlnb1wiOlwiNDZcIixcImVzdGFkb1wiOmZhbHNlfV0sXCJlc3RhZG9cIjpmYWxzZSxcImVtcHJlc2FJZFwiOlwiRkRcIixcIm5vbWJyZUVtcHJlc2FcIjpcIkZBUk1BQ0lBUyBEVUFOQVwifSx7XCJub21icmVcIjpcIkZFUlJPQ0FSUklMRVNcIixcImNvZGlnb1wiOlwiNjdcIixcImJvZGVnYXNcIjpbe1wibm9tYnJlXCI6XCJGRVJST0NBUlJJTEVTXCIsXCJjb2RpZ29cIjpcIjY3XCIsXCJlc3RhZG9cIjpmYWxzZX1dLFwiZXN0YWRvXCI6ZmFsc2UsXCJlbXByZXNhSWRcIjpcIkZEXCIsXCJub21icmVFbXByZXNhXCI6XCJGQVJNQUNJQVMgRFVBTkFcIn0se1wibm9tYnJlXCI6XCJHRU5PVkFcIixcImNvZGlnb1wiOlwiODhcIixcImJvZGVnYXNcIjpbe1wibm9tYnJlXCI6XCJHRU5PVkFcIixcImNvZGlnb1wiOlwiODhcIixcImVzdGFkb1wiOmZhbHNlfV0sXCJlc3RhZG9cIjpmYWxzZSxcImVtcHJlc2FJZFwiOlwiRkRcIixcIm5vbWJyZUVtcHJlc2FcIjpcIkZBUk1BQ0lBUyBEVUFOQVwifSx7XCJub21icmVcIjpcIk1BTiBQQUxPIEdSQU5ERVwiLFwiY29kaWdvXCI6XCI1NFwiLFwiYm9kZWdhc1wiOlt7XCJub21icmVcIjpcIk1BTiBQQUxPIEdSQU5ERVwiLFwiY29kaWdvXCI6XCI1NFwiLFwiZXN0YWRvXCI6ZmFsc2V9XSxcImVzdGFkb1wiOmZhbHNlLFwiZW1wcmVzYUlkXCI6XCJGRFwiLFwibm9tYnJlRW1wcmVzYVwiOlwiRkFSTUFDSUFTIERVQU5BXCJ9LHtcIm5vbWJyZVwiOlwiUEFMTUlSQVwiLFwiY29kaWdvXCI6XCIxNFwiLFwiYm9kZWdhc1wiOlt7XCJub21icmVcIjpcIlBBTE1JUkFcIixcImNvZGlnb1wiOlwiMTRcIixcImVzdGFkb1wiOmZhbHNlfV0sXCJlc3RhZG9cIjpmYWxzZSxcImVtcHJlc2FJZFwiOlwiRkRcIixcIm5vbWJyZUVtcHJlc2FcIjpcIkZBUk1BQ0lBUyBEVUFOQVwifSx7XCJub21icmVcIjpcIlRVTFVBXCIsXCJjb2RpZ29cIjpcIjEyXCIsXCJib2RlZ2FzXCI6W3tcIm5vbWJyZVwiOlwiVFVMVUFcIixcImNvZGlnb1wiOlwiMTJcIixcImVzdGFkb1wiOmZhbHNlfV0sXCJlc3RhZG9cIjpmYWxzZSxcImVtcHJlc2FJZFwiOlwiRkRcIixcIm5vbWJyZUVtcHJlc2FcIjpcIkZBUk1BQ0lBUyBEVUFOQVwifSx7XCJub21icmVcIjpcIlRVTUFDTyBQVUVSVE9TXCIsXCJjb2RpZ29cIjpcIjEwXCIsXCJib2RlZ2FzXCI6W3tcIm5vbWJyZVwiOlwiUFVFUlRPUyBUVU1BQ09cIixcImNvZGlnb1wiOlwiMTBcIixcImVzdGFkb1wiOmZhbHNlfV0sXCJlc3RhZG9cIjpmYWxzZSxcImVtcHJlc2FJZFwiOlwiRkRcIixcIm5vbWJyZUVtcHJlc2FcIjpcIkZBUk1BQ0lBUyBEVUFOQVwifSx7XCJub21icmVcIjpcIlBVRVJUTyBURUpBREFcIixcImNvZGlnb1wiOlwiNzVcIixcImJvZGVnYXNcIjpbe1wibm9tYnJlXCI6XCJQVUVSVE8gVEVKQURBXCIsXCJjb2RpZ29cIjpcIjc1XCIsXCJlc3RhZG9cIjpmYWxzZX1dLFwiZXN0YWRvXCI6ZmFsc2UsXCJlbXByZXNhSWRcIjpcIkZEXCIsXCJub21icmVFbXByZXNhXCI6XCJGQVJNQUNJQVMgRFVBTkFcIn0se1wibm9tYnJlXCI6XCJZVU1CT1wiLFwiY29kaWdvXCI6XCI1NlwiLFwiYm9kZWdhc1wiOlt7XCJub21icmVcIjpcIllVTUJPXCIsXCJjb2RpZ29cIjpcIjU2XCIsXCJlc3RhZG9cIjpmYWxzZX1dLFwiZXN0YWRvXCI6ZmFsc2UsXCJlbXByZXNhSWRcIjpcIkZEXCIsXCJub21icmVFbXByZXNhXCI6XCJGQVJNQUNJQVMgRFVBTkFcIn0se1wibm9tYnJlXCI6XCJBTlNFUk1BXCIsXCJjb2RpZ29cIjpcIjcwXCIsXCJib2RlZ2FzXCI6W3tcIm5vbWJyZVwiOlwiRkFSTUFDSUEgQU5TRVJNQVwiLFwiY29kaWdvXCI6XCI3MFwiLFwiZXN0YWRvXCI6ZmFsc2V9XSxcImVzdGFkb1wiOmZhbHNlLFwiZW1wcmVzYUlkXCI6XCJGRFwiLFwibm9tYnJlRW1wcmVzYVwiOlwiRkFSTUFDSUFTIERVQU5BXCJ9LHtcIm5vbWJyZVwiOlwiQlVHQVwiLFwiY29kaWdvXCI6XCIxM1wiLFwiYm9kZWdhc1wiOlt7XCJub21icmVcIjpcIkJVR0FcIixcImNvZGlnb1wiOlwiMTNcIixcImVzdGFkb1wiOmZhbHNlfV0sXCJlc3RhZG9cIjpmYWxzZSxcImVtcHJlc2FJZFwiOlwiRkRcIixcIm5vbWJyZUVtcHJlc2FcIjpcIkZBUk1BQ0lBUyBEVUFOQVwifSx7XCJub21icmVcIjpcIlBVRVJUT1MgQ0FMSVwiLFwiY29kaWdvXCI6XCI2NlwiLFwiYm9kZWdhc1wiOlt7XCJub21icmVcIjpcIlBVRVJUT1MgQ0FMSVwiLFwiY29kaWdvXCI6XCI2NlwiLFwiZXN0YWRvXCI6ZmFsc2V9XSxcImVzdGFkb1wiOmZhbHNlLFwiZW1wcmVzYUlkXCI6XCJGRFwiLFwibm9tYnJlRW1wcmVzYVwiOlwiRkFSTUFDSUFTIERVQU5BXCJ9LHtcIm5vbWJyZVwiOlwiWkFSWkFMXCIsXCJjb2RpZ29cIjpcIjE1XCIsXCJib2RlZ2FzXCI6W3tcIm5vbWJyZVwiOlwiWkFSWkFMXCIsXCJjb2RpZ29cIjpcIjE1XCIsXCJlc3RhZG9cIjpmYWxzZX1dLFwiZXN0YWRvXCI6ZmFsc2UsXCJlbXByZXNhSWRcIjpcIkZEXCIsXCJub21icmVFbXByZXNhXCI6XCJGQVJNQUNJQVMgRFVBTkFcIn0se1wibm9tYnJlXCI6XCJNQUdJU1RFUklPLUNBTElcIixcImNvZGlnb1wiOlwiMDZcIixcImJvZGVnYXNcIjpbe1wibm9tYnJlXCI6XCJNQUdJU1RFUklPIENBTElcIixcImNvZGlnb1wiOlwiMDZcIixcImVzdGFkb1wiOmZhbHNlfV0sXCJlc3RhZG9cIjpmYWxzZSxcImVtcHJlc2FJZFwiOlwiRkRcIixcIm5vbWJyZUVtcHJlc2FcIjpcIkZBUk1BQ0lBUyBEVUFOQVwifSx7XCJub21icmVcIjpcIkJVRU5BVkVOVFVSQSBNQUdJU1wiLFwiY29kaWdvXCI6XCIwOFwiLFwiYm9kZWdhc1wiOlt7XCJub21icmVcIjpcIkJVRU5BViBNQUdJU1wiLFwiY29kaWdvXCI6XCIwOFwiLFwiZXN0YWRvXCI6ZmFsc2V9XSxcImVzdGFkb1wiOmZhbHNlLFwiZW1wcmVzYUlkXCI6XCJGRFwiLFwibm9tYnJlRW1wcmVzYVwiOlwiRkFSTUFDSUFTIERVQU5BXCJ9LHtcIm5vbWJyZVwiOlwiU0VNQVEgUVVJTkRJT1wiLFwiY29kaWdvXCI6XCIyOFwiLFwiYm9kZWdhc1wiOlt7XCJub21icmVcIjpcIlNFTUFRIFFVSU5ESU9cIixcImNvZGlnb1wiOlwiMjhcIixcImVzdGFkb1wiOmZhbHNlfV0sXCJlc3RhZG9cIjpmYWxzZSxcImVtcHJlc2FJZFwiOlwiRkRcIixcIm5vbWJyZUVtcHJlc2FcIjpcIkZBUk1BQ0lBUyBEVUFOQVwifSx7XCJub21icmVcIjpcIlZJVFJJTkEgU0FMQUhPTkRBXCIsXCJjb2RpZ29cIjpcIjYzXCIsXCJib2RlZ2FzXCI6W3tcIm5vbWJyZVwiOlwiVklUUklOQSBTQUxBSE9OREFcIixcImNvZGlnb1wiOlwiNjNcIixcImVzdGFkb1wiOmZhbHNlfV0sXCJlc3RhZG9cIjpmYWxzZSxcImVtcHJlc2FJZFwiOlwiRkRcIixcIm5vbWJyZUVtcHJlc2FcIjpcIkZBUk1BQ0lBUyBEVUFOQVwifSx7XCJub21icmVcIjpcIlBFUkVJUkFcIixcImNvZGlnb1wiOlwiNjRcIixcImJvZGVnYXNcIjpbe1wibm9tYnJlXCI6XCJQRVJFSVJBXCIsXCJjb2RpZ29cIjpcIjY0XCIsXCJlc3RhZG9cIjpmYWxzZX1dLFwiZXN0YWRvXCI6ZmFsc2UsXCJlbXByZXNhSWRcIjpcIkZEXCIsXCJub21icmVFbXByZXNhXCI6XCJGQVJNQUNJQVMgRFVBTkFcIn0se1wibm9tYnJlXCI6XCJKQU1VTkRJXCIsXCJjb2RpZ29cIjpcIjc0XCIsXCJib2RlZ2FzXCI6W3tcIm5vbWJyZVwiOlwiSkFNVU5ESVwiLFwiY29kaWdvXCI6XCI3NFwiLFwiZXN0YWRvXCI6ZmFsc2V9XSxcImVzdGFkb1wiOmZhbHNlLFwiZW1wcmVzYUlkXCI6XCJGRFwiLFwibm9tYnJlRW1wcmVzYVwiOlwiRkFSTUFDSUFTIERVQU5BXCJ9LHtcIm5vbWJyZVwiOlwiQ0FSVEFHT1wiLFwiY29kaWdvXCI6XCIxMVwiLFwiYm9kZWdhc1wiOlt7XCJub21icmVcIjpcIkNBUlRBR09cIixcImNvZGlnb1wiOlwiMTFcIixcImVzdGFkb1wiOmZhbHNlfV0sXCJlc3RhZG9cIjpmYWxzZSxcImVtcHJlc2FJZFwiOlwiRkRcIixcIm5vbWJyZUVtcHJlc2FcIjpcIkZBUk1BQ0lBUyBEVUFOQVwifSx7XCJub21icmVcIjpcIlJPTERBTklMTE9cIixcImNvZGlnb1wiOlwiMTZcIixcImJvZGVnYXNcIjpbe1wibm9tYnJlXCI6XCJST0xEQU5JTExPXCIsXCJjb2RpZ29cIjpcIjE2XCIsXCJlc3RhZG9cIjpmYWxzZX1dLFwiZXN0YWRvXCI6ZmFsc2UsXCJlbXByZXNhSWRcIjpcIkZEXCIsXCJub21icmVFbXByZXNhXCI6XCJGQVJNQUNJQVMgRFVBTkFcIn1dfSx7XCJub21icmVcIjpcIkJPREVHQSBWSVJUVUFMIERVQU5BXCIsXCJjb2RpZ29cIjpcIjA1XCIsXCJjZW50cm9zVXRpbGlkYWRcIjpbe1wibm9tYnJlXCI6XCJCT0RFR0EgVklSVFVBTCBEVUFOQVwiLFwiY29kaWdvXCI6XCIyIFwiLFwiYm9kZWdhc1wiOlt7XCJub21icmVcIjpcIkJPREVHQSBWSVJUVUFMIERVQU5BXCIsXCJjb2RpZ29cIjpcIjA1XCIsXCJlc3RhZG9cIjpmYWxzZX0se1wibm9tYnJlXCI6XCJCT0RFR0EgVEFCTEVURUFET1NcIixcImNvZGlnb1wiOlwiMDZcIixcImVzdGFkb1wiOmZhbHNlfV0sXCJlc3RhZG9cIjpmYWxzZSxcImVtcHJlc2FJZFwiOlwiMDVcIixcIm5vbWJyZUVtcHJlc2FcIjpcIkJPREVHQSBWSVJUVUFMIERVQU5BXCJ9XX0se1wibm9tYnJlXCI6XCJDTElOSUNBIFNBTlRBIFNPRklBIERFTCBQQUNJRklDTyBMVERBXCIsXCJjb2RpZ29cIjpcIjAyXCIsXCJjZW50cm9zVXRpbGlkYWRcIjpbe1wibm9tYnJlXCI6XCJTQU5UQSBTT0ZJQSAtIEJVRU5BVkVOVFVSQVwiLFwiY29kaWdvXCI6XCIwMlwiLFwiYm9kZWdhc1wiOlt7XCJub21icmVcIjpcIkZBUk1BQ0lBIEdFTkVSQUwgLSBTQU5UQSBTT0ZJQVwiLFwiY29kaWdvXCI6XCIxXCIsXCJlc3RhZG9cIjpmYWxzZX0se1wibm9tYnJlXCI6XCJGQVJNQUNJQSBBTFRFUk5BXCIsXCJjb2RpZ29cIjpcIjEwXCIsXCJlc3RhZG9cIjpmYWxzZX0se1wibm9tYnJlXCI6XCJCT0RFR0EgRVNURVJJTElaQUNJT04gLSBTQU5UQSBTT0ZJQVwiLFwiY29kaWdvXCI6XCIxMVwiLFwiZXN0YWRvXCI6ZmFsc2V9LHtcIm5vbWJyZVwiOlwiRkFSTUFDSUEgQ0lSVUdJQSAtIFNBTlRBIFNPRklBXCIsXCJjb2RpZ29cIjpcIjJcIixcImVzdGFkb1wiOmZhbHNlfSx7XCJub21icmVcIjpcIkJPREVHQSBMQUJPUkFUT1JJTyAtIFNBTlRBIFNPRklBXCIsXCJjb2RpZ29cIjpcIjNcIixcImVzdGFkb1wiOmZhbHNlfSx7XCJub21icmVcIjpcIkFMTUFDRU4gR0VORVJBTCAtIFNBTlRBIFNPRklBXCIsXCJjb2RpZ29cIjpcIjRcIixcImVzdGFkb1wiOmZhbHNlfSx7XCJub21icmVcIjpcIkJPREVHQSBBQ1RJVk9TIEZJSk9TXCIsXCJjb2RpZ29cIjpcIjZcIixcImVzdGFkb1wiOmZhbHNlfSx7XCJub21icmVcIjpcIkJPREVHQSBBTFRPIENPU1RPXCIsXCJjb2RpZ29cIjpcIjdcIixcImVzdGFkb1wiOmZhbHNlfSx7XCJub21icmVcIjpcIkZBUk1BQ0lBIERFIElNQUdFTk9MT0dJQVwiLFwiY29kaWdvXCI6XCI4XCIsXCJlc3RhZG9cIjpmYWxzZX1dLFwiZXN0YWRvXCI6ZmFsc2UsXCJlbXByZXNhSWRcIjpcIjAyXCIsXCJub21icmVFbXByZXNhXCI6XCJDTElOSUNBIFNBTlRBIFNPRklBIERFTCBQQUNJRklDTyBMVERBXCJ9XX0se1wibm9tYnJlXCI6XCJNSU5ERUZFTlNBXCIsXCJjb2RpZ29cIjpcIkJNXCIsXCJjZW50cm9zVXRpbGlkYWRcIjpbe1wibm9tYnJlXCI6XCJIT1NQSVRBTCBDRU5UUkFMIE1JTElUQVIgKEhPTUlDKVwiLFwiY29kaWdvXCI6XCI1OVwiLFwiYm9kZWdhc1wiOlt7XCJub21icmVcIjpcIkhPU1AuIENFTlRSQUwgTUlMSVRBXCIsXCJjb2RpZ29cIjpcIjU5XCIsXCJlc3RhZG9cIjpmYWxzZX1dLFwiZXN0YWRvXCI6ZmFsc2UsXCJlbXByZXNhSWRcIjpcIkJNXCIsXCJub21icmVFbXByZXNhXCI6XCJNSU5ERUZFTlNBXCJ9XX0se1wibm9tYnJlXCI6XCJGQVJNQUNJQSBQT1BBWUFOIE1FRElQT0xcIixcImNvZGlnb1wiOlwiODFcIixcImNlbnRyb3NVdGlsaWRhZFwiOlt7XCJub21icmVcIjpcIkZBUk1BQ0lBIFBPUEFZQU4gTUVESVBPTFwiLFwiY29kaWdvXCI6XCIyIFwiLFwiYm9kZWdhc1wiOlt7XCJub21icmVcIjpcIkZBUk1BQ0lBIFBPUEFZQU4gTUVESVBPTFwiLFwiY29kaWdvXCI6XCI4MVwiLFwiZXN0YWRvXCI6ZmFsc2V9XSxcImVzdGFkb1wiOmZhbHNlLFwiZW1wcmVzYUlkXCI6XCI4MVwiLFwibm9tYnJlRW1wcmVzYVwiOlwiRkFSTUFDSUEgUE9QQVlBTiBNRURJUE9MXCJ9XX0se1wibm9tYnJlXCI6XCJCT0QgQlFVSUxMQSBEVUFOQVwiLFwiY29kaWdvXCI6XCJCUVwiLFwiY2VudHJvc1V0aWxpZGFkXCI6W3tcIm5vbWJyZVwiOlwiQlFVSUxMQVwiLFwiY29kaWdvXCI6XCJCUVwiLFwiYm9kZWdhc1wiOlt7XCJub21icmVcIjpcIkJPREJRVUlMTEFcIixcImNvZGlnb1wiOlwiQlFcIixcImVzdGFkb1wiOmZhbHNlfV0sXCJlc3RhZG9cIjpmYWxzZSxcImVtcHJlc2FJZFwiOlwiQlFcIixcIm5vbWJyZUVtcHJlc2FcIjpcIkJPRCBCUVVJTExBIERVQU5BXCJ9XX0se1wibm9tYnJlXCI6XCJDT1NNSVRFVCBMVERBXCIsXCJjb2RpZ29cIjpcIjAxXCIsXCJjZW50cm9zVXRpbGlkYWRcIjpbe1wibm9tYnJlXCI6XCJDT1NNSVRFVCAtIENBTElcIixcImNvZGlnb1wiOlwiMDFcIixcImJvZGVnYXNcIjpbe1wibm9tYnJlXCI6XCJCT0RFR0EgQUxUTyBDT1NUTyAtIFJEXCIsXCJjb2RpZ29cIjpcIkJBXCIsXCJlc3RhZG9cIjpmYWxzZX0se1wibm9tYnJlXCI6XCJCT0RFR0EgQkFOQ08gREUgU0FOR1JFXCIsXCJjb2RpZ29cIjpcIkJCXCIsXCJlc3RhZG9cIjpmYWxzZX0se1wibm9tYnJlXCI6XCJGQVJNQUNJQSBDSVJVR0lBLURVQU5BXCIsXCJjb2RpZ29cIjpcIkJDXCIsXCJlc3RhZG9cIjpmYWxzZX0se1wibm9tYnJlXCI6XCJGQVJNQUNJQSBBTFRFUk5BIC0gUkVZIERBVklEXCIsXCJjb2RpZ29cIjpcIkJGXCIsXCJlc3RhZG9cIjpmYWxzZX0se1wibm9tYnJlXCI6XCJCT0RFR0EgSEVNT0RJTkFNSUEgUlwiLFwiY29kaWdvXCI6XCJCSFwiLFwiZXN0YWRvXCI6ZmFsc2V9LHtcIm5vbWJyZVwiOlwiQk9ERUdBIElNQUdFTk9MT0dJQSBSRFwiLFwiY29kaWdvXCI6XCJCSVwiLFwiZXN0YWRvXCI6ZmFsc2V9LHtcIm5vbWJyZVwiOlwiQk9ERUdBIExBQk9SQVRPUklPXCIsXCJjb2RpZ29cIjpcIkJMXCIsXCJlc3RhZG9cIjpmYWxzZX0se1wibm9tYnJlXCI6XCJCT0RFR0EgT05DT0xPR0lBXCIsXCJjb2RpZ29cIjpcIkJPXCIsXCJlc3RhZG9cIjpmYWxzZX0se1wibm9tYnJlXCI6XCJGQVJNQUNJQSBTT1RBTk8gLSBEVUFOQVwiLFwiY29kaWdvXCI6XCJCU1wiLFwiZXN0YWRvXCI6ZmFsc2V9LHtcIm5vbWJyZVwiOlwiRkFSTUFDSUEgVVJHICBEVUFOQVwiLFwiY29kaWdvXCI6XCJCVVwiLFwiZXN0YWRvXCI6ZmFsc2V9LHtcIm5vbWJyZVwiOlwiQ09OU0lHIEFMVE8gQ09TVE9cIixcImNvZGlnb1wiOlwiQ0FcIixcImVzdGFkb1wiOmZhbHNlfSx7XCJub21icmVcIjpcIkNPTlNJR05BQ0lPTiBIRU1PRElOQU1JQSBIVVZcIixcImNvZGlnb1wiOlwiQ0hcIixcImVzdGFkb1wiOmZhbHNlfSx7XCJub21icmVcIjpcIkhPU1AgQ0FSRElPIFkgSEVNT0RJXCIsXCJjb2RpZ29cIjpcIkhDXCIsXCJlc3RhZG9cIjpmYWxzZX1dLFwiZXN0YWRvXCI6ZmFsc2UsXCJlbXByZXNhSWRcIjpcIjAxXCIsXCJub21icmVFbXByZXNhXCI6XCJDT1NNSVRFVCBMVERBXCJ9XX0se1wibm9tYnJlXCI6XCJGQVJNQUNJQSBZVU1CT1wiLFwiY29kaWdvXCI6XCI1NlwiLFwiY2VudHJvc1V0aWxpZGFkXCI6W3tcIm5vbWJyZVwiOlwiRkFSTUFDSUEgWVVNQk9cIixcImNvZGlnb1wiOlwiMiBcIixcImJvZGVnYXNcIjpbe1wibm9tYnJlXCI6XCJGQVJNQUNJQSBZVU1CT1wiLFwiY29kaWdvXCI6XCI1NlwiLFwiZXN0YWRvXCI6ZmFsc2V9XSxcImVzdGFkb1wiOmZhbHNlLFwiZW1wcmVzYUlkXCI6XCI1NlwiLFwibm9tYnJlRW1wcmVzYVwiOlwiRkFSTUFDSUEgWVVNQk9cIn1dfSx7XCJub21icmVcIjpcIkRVQU5BICYgQ0lBIExUREEuXCIsXCJjb2RpZ29cIjpcIjAzXCIsXCJjZW50cm9zVXRpbGlkYWRcIjpbe1wibm9tYnJlXCI6XCJEVUFOQVwiLFwiY29kaWdvXCI6XCIxIFwiLFwiYm9kZWdhc1wiOlt7XCJub21icmVcIjpcIkJPREVHQSBEVUFOQVwiLFwiY29kaWdvXCI6XCIwM1wiLFwiZXN0YWRvXCI6ZmFsc2V9LHtcIm5vbWJyZVwiOlwiQk9ERUdBIENPU01JVEVUXCIsXCJjb2RpZ29cIjpcIjA2XCIsXCJlc3RhZG9cIjpmYWxzZX1dLFwiZXN0YWRvXCI6ZmFsc2UsXCJlbXByZXNhSWRcIjpcIjAzXCIsXCJub21icmVFbXByZXNhXCI6XCJEVUFOQSAmIENJQSBMVERBLlwifV19LHtcIm5vbWJyZVwiOlwiRkFSTUFDSUEgRFVBTkEgTk9SVEVcIixcImNvZGlnb1wiOlwiMTdcIixcImNlbnRyb3NVdGlsaWRhZFwiOlt7XCJub21icmVcIjpcIkZBUk1BQ0lBIERVQU5BIE5PUlRFXCIsXCJjb2RpZ29cIjpcIjIgXCIsXCJib2RlZ2FzXCI6W3tcIm5vbWJyZVwiOlwiRFVBTkEgTk9SVEVcIixcImNvZGlnb1wiOlwiMTdcIixcImVzdGFkb1wiOmZhbHNlfV0sXCJlc3RhZG9cIjpmYWxzZSxcImVtcHJlc2FJZFwiOlwiMTdcIixcIm5vbWJyZUVtcHJlc2FcIjpcIkZBUk1BQ0lBIERVQU5BIE5PUlRFXCJ9XX1dLFwiZW1wcmVzYXNVc3VhcmlvXCI6W3tcIm5vbWJyZVwiOlwiRkFSTUFDSUFTIERVQU5BXCIsXCJjb2RpZ29cIjpcIkZEXCIsXCJjZW50cm9zVXRpbGlkYWRcIjpbXSxcIiQkaGFzaEtleVwiOlwib2JqZWN0OjExXCJ9LHtcIm5vbWJyZVwiOlwiQ09TTUlURVQgTFREQVwiLFwiY29kaWdvXCI6XCIwMVwiLFwiY2VudHJvc1V0aWxpZGFkXCI6W10sXCIkJGhhc2hLZXlcIjpcIm9iamVjdDoxMlwifSx7XCJub21icmVcIjpcIkRVQU5BICYgQ0lBIExUREEuXCIsXCJjb2RpZ29cIjpcIjAzXCIsXCJjZW50cm9zVXRpbGlkYWRcIjpbe1wibm9tYnJlXCI6XCJEVUFOQVwiLFwiY29kaWdvXCI6XCIxIFwiLFwiYm9kZWdhc1wiOlt7XCJub21icmVcIjpcIkJPREVHQSBEVUFOQVwiLFwiY29kaWdvXCI6XCIwM1wiLFwiZXN0YWRvXCI6ZmFsc2UsXCIkJGhhc2hLZXlcIjpcIm9iamVjdDoyN1wifSx7XCJub21icmVcIjpcIkJPREVHQSBDT1NNSVRFVFwiLFwiY29kaWdvXCI6XCIwNlwiLFwiZXN0YWRvXCI6ZmFsc2UsXCIkJGhhc2hLZXlcIjpcIm9iamVjdDoyOFwifV0sXCJlc3RhZG9cIjpmYWxzZSxcImVtcHJlc2FJZFwiOlwiMDNcIixcIm5vbWJyZUVtcHJlc2FcIjpcIkRVQU5BICYgQ0lBIExUREEuXCIsXCJib2RlZ2FcIjp7XCJub21icmVcIjpcIkJPREVHQSBDT1NNSVRFVFwiLFwiY29kaWdvXCI6XCIwNlwiLFwiZXN0YWRvXCI6ZmFsc2UsXCIkJGhhc2hLZXlcIjpcIm9iamVjdDoyOFwifSxcIiQkaGFzaEtleVwiOlwib2JqZWN0OjI0XCJ9XSxcImNlbnRyb1V0aWxpZGFkXCI6e1wibm9tYnJlXCI6XCJEVUFOQVwiLFwiY29kaWdvXCI6XCIxIFwiLFwiYm9kZWdhc1wiOlt7XCJub21icmVcIjpcIkJPREVHQSBEVUFOQVwiLFwiY29kaWdvXCI6XCIwM1wiLFwiZXN0YWRvXCI6ZmFsc2UsXCIkJGhhc2hLZXlcIjpcIm9iamVjdDoyN1wifSx7XCJub21icmVcIjpcIkJPREVHQSBDT1NNSVRFVFwiLFwiY29kaWdvXCI6XCIwNlwiLFwiZXN0YWRvXCI6ZmFsc2UsXCIkJGhhc2hLZXlcIjpcIm9iamVjdDoyOFwifV0sXCJlc3RhZG9cIjpmYWxzZSxcImVtcHJlc2FJZFwiOlwiMDNcIixcIm5vbWJyZUVtcHJlc2FcIjpcIkRVQU5BICYgQ0lBIExUREEuXCIsXCJib2RlZ2FcIjp7XCJub21icmVcIjpcIkJPREVHQSBDT1NNSVRFVFwiLFwiY29kaWdvXCI6XCIwNlwiLFwiZXN0YWRvXCI6ZmFsc2UsXCIkJGhhc2hLZXlcIjpcIm9iamVjdDoyOFwifSxcIiQkaGFzaEtleVwiOlwib2JqZWN0OjI0XCJ9LFwiJCRoYXNoS2V5XCI6XCJvYmplY3Q6MTNcIn0se1wibm9tYnJlXCI6XCJCT0QgQlFVSUxMQSBEVUFOQVwiLFwiY29kaWdvXCI6XCJCUVwiLFwiY2VudHJvc1V0aWxpZGFkXCI6W10sXCIkJGhhc2hLZXlcIjpcIm9iamVjdDoxNFwifSx7XCJub21icmVcIjpcIkZBUk1BQ0lBIERVQU5BIE5PUlRFXCIsXCJjb2RpZ29cIjpcIjE3XCIsXCJjZW50cm9zVXRpbGlkYWRcIjpbXSxcIiQkaGFzaEtleVwiOlwib2JqZWN0OjE1XCJ9LHtcIm5vbWJyZVwiOlwiQk9ERUdBIFZJUlRVQUwgRFVBTkFcIixcImNvZGlnb1wiOlwiMDVcIixcImNlbnRyb3NVdGlsaWRhZFwiOltdLFwiJCRoYXNoS2V5XCI6XCJvYmplY3Q6MTZcIn1dLFwic2VsZWNjaW9uYWRvXCI6ZmFsc2UsXCJzb2NrZXRJZFwiOlwiXCIsXCJlbXByZXNhXCI6e1wibm9tYnJlXCI6XCJEVUFOQSAmIENJQSBMVERBLlwiLFwiY29kaWdvXCI6XCIwM1wiLFwiY2VudHJvc1V0aWxpZGFkXCI6W3tcIm5vbWJyZVwiOlwiRFVBTkFcIixcImNvZGlnb1wiOlwiMSBcIixcImJvZGVnYXNcIjpbe1wibm9tYnJlXCI6XCJCT0RFR0EgRFVBTkFcIixcImNvZGlnb1wiOlwiMDNcIixcImVzdGFkb1wiOmZhbHNlLFwiJCRoYXNoS2V5XCI6XCJvYmplY3Q6MjdcIn0se1wibm9tYnJlXCI6XCJCT0RFR0EgQ09TTUlURVRcIixcImNvZGlnb1wiOlwiMDZcIixcImVzdGFkb1wiOmZhbHNlLFwiJCRoYXNoS2V5XCI6XCJvYmplY3Q6MjhcIn1dLFwiZXN0YWRvXCI6ZmFsc2UsXCJlbXByZXNhSWRcIjpcIjAzXCIsXCJub21icmVFbXByZXNhXCI6XCJEVUFOQSAmIENJQSBMVERBLlwiLFwiYm9kZWdhXCI6e1wibm9tYnJlXCI6XCJCT0RFR0EgQ09TTUlURVRcIixcImNvZGlnb1wiOlwiMDZcIixcImVzdGFkb1wiOmZhbHNlLFwiJCRoYXNoS2V5XCI6XCJvYmplY3Q6MjhcIn0sXCIkJGhhc2hLZXlcIjpcIm9iamVjdDoyNFwifV0sXCJjZW50cm9VdGlsaWRhZFwiOntcIm5vbWJyZVwiOlwiRFVBTkFcIixcImNvZGlnb1wiOlwiMSBcIixcImJvZGVnYXNcIjpbe1wibm9tYnJlXCI6XCJCT0RFR0EgRFVBTkFcIixcImNvZGlnb1wiOlwiMDNcIixcImVzdGFkb1wiOmZhbHNlLFwiJCRoYXNoS2V5XCI6XCJvYmplY3Q6MjdcIn0se1wibm9tYnJlXCI6XCJCT0RFR0EgQ09TTUlURVRcIixcImNvZGlnb1wiOlwiMDZcIixcImVzdGFkb1wiOmZhbHNlLFwiJCRoYXNoS2V5XCI6XCJvYmplY3Q6MjhcIn1dLFwiZXN0YWRvXCI6ZmFsc2UsXCJlbXByZXNhSWRcIjpcIjAzXCIsXCJub21icmVFbXByZXNhXCI6XCJEVUFOQSAmIENJQSBMVERBLlwiLFwiYm9kZWdhXCI6e1wibm9tYnJlXCI6XCJCT0RFR0EgQ09TTUlURVRcIixcImNvZGlnb1wiOlwiMDZcIixcImVzdGFkb1wiOmZhbHNlLFwiJCRoYXNoS2V5XCI6XCJvYmplY3Q6MjhcIn0sXCIkJGhhc2hLZXlcIjpcIm9iamVjdDoyNFwifSxcIiQkaGFzaEtleVwiOlwib2JqZWN0OjEzXCJ9LFwibW9kdWxvQWN0dWFsXCI6e1wiaWRcIjpcInVzdWFyaW9fbW9kdWxvXzY4XCIsXCJwYXJlbnRcIjozMCxcIm5vbWJyZVwiOlwiU2lzbWVkXCIsXCJzdGF0ZVwiOlwiU2lzbWVkXCIsXCJpY29uXCI6XCJnbHlwaGljb24gZ2x5cGhpY29uLWxpc3QtYWx0XCIsXCJvcGNpb25lc1wiOnt9LFwidmFyaWFibGVzXCI6e30sXCJlc1BhZHJlXCI6ZmFsc2UsXCJhbGlhc1wiOlwic2lzbWVkXCJ9fSIsImlhdCI6MTU4OTIxODg2NCwiZXhwIjoxNTg5MjE4ODg0fQ.SyT9jQqRAJ8TuYfZH7_4FJGBwM1j0dY0kkNu8UBto-c"


  constructor() {

  }

  verificarLogin() {

    console.log("el item de localstorage = ", localStorage.getItem('userToken'));
    if (!!(localStorage.getItem('userToken'))) {
      //hay un token en ls. si no lo hubiera, undefined es false por esto !!
      console.log("entra en la condicion");
      this.doLogin();
    } else {
      //no hay un token en local storage
      console.log("no entra en la condicion");
      this.logout();
    }
  }

  doLogin() {
    console.log();
    console.log("abajo el token decodificado: ");
    console.log(JSON.parse(jwt_decode(this.token).userInfo));
    console.log("arriba el token decodificado ");
    localStorage.setItem('userToken', 'asdfadfa.asdedffwe.afwqefwef.dfgdfgs');
    this.loggedInSource.next(true);
    this.openedSource.next(true);
    var formatedMenu = this.getFormatedMenu();
    this.menuSource.next(formatedMenu);
  }

  logout() {
    localStorage.removeItem('userToken');
    console.log("localstorage despues de logout: ", localStorage);
    this.loggedInSource.next(false);
    this.openedSource.next(false);
  }

  toggleMenu(opened) {
    this.openedSource.next(opened);

    console.log("constructor servicio login -------------------------------");
    var url = 'http://localhost:4005/authentication/login';
    var data = {
      userName: "mauricio.barrios",
      password: "123456"
    };

    fetch(url, {
      credentials: 'include',
      method: 'POST', // or 'PUT'
      body: JSON.stringify(data), // data can be `string` or {object}!
      headers: {
        'Content-Type': 'application/json'
      }
    }).then((res) => {
        if (res.status >= 200 && res.status <= 400){
          return res.json();
        }else{
          throw res;
        }
    }).then(response => {
      //caso de éxito
      console.log('Success --------------------------- test API Login:', response);
      console.log('Response Headers sds-----------------', response.getResponseHeader('auth-token'));
    }).catch(error => {
      console.log('Error --------------------------- test API Login:', error)
    });

  }

  getLoggedIn() {
    this.verificarLogin();
    return this.loggedIn;
  }

  getFormatedMenu() {
    var modulosParsed = JSON.parse(this.userObject).modulos;
    var modulosFormated = this.formatModuleObjects(modulosParsed);
    var menu = this.obtenerNiveles(modulosFormated);
    return menu;
  }

  obtenerRutasPermitidas() {
    var modulos = JSON.parse(this.userObject).modulos;
    var rutas = ["", 'no_autorizado'];
    modulos.map((item, index) => {
      if (!(item.esPadre)) {
        rutas.push(`${item.carpetaRaiz}/#/${item.url}`)
      }
    })
    console.log(rutas);
    return rutas;
  };

  showLoader() {
    this.loaderSource.next(true);
  }

  hideLoader() {
    this.loaderSource.next(false);
  }

  /* ******************************** INICIA HELPERS ********************************** */

  formatMenu() {
    var modulosParsed = JSON.parse(this.userObject).modulos;
    var modulosFormated = this.formatModuleObjects(modulosParsed);
    var menu = this.obtenerNiveles(modulosFormated);
    return JSON.parse(this.userObject).modulos;
  }

  formatModuleObjects(modulos) {
    var _modulos: any = [];
    modulos.forEach(item => {
      var obj = {
        name: item.nombre,
        url: item.url,
        parent_id: item.parent_id,
        modulo_id: item.modulo_id,
        carpetaRaiz: item.carpetaRaiz,
        esPadre: item.esPadre,
        children: []
      };
      _modulos.push(obj);
    })
    return _modulos;
  }

  obtenerNiveles(modulos) {
    modulos.forEach(_item => {
      this.obtenerSubniveles(_item, modulos)
    })
    modulos = this.eliminarRepetidos(modulos);
    return modulos;
  }

  obtenerSubniveles(modulo, modulos) {
    modulos.forEach(_item => {
      var objPadre = _item;
      var esRepetido = modulo.children.filter(e => {
        return e.modulo_id == _item.modulo_id
      })
      if (_item.parent_id == modulo.modulo_id) {
        if (esRepetido.length == 0) { modulo.children.push(_item); }
        if (_item.esPadre) {
          this.obtenerSubniveles(_item, modulos)
        }
      }
    })
  }

  eliminarRepetidos(modulos) {
    var modulos = modulos.filter(item => {
      return item.parent_id == "#"
    })
    return modulos
  }

  /* ******************************** FINALIZA HELPERS ********************************** */

}
