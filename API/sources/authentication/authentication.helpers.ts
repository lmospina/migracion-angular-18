import AuthenticationQuery from './authentication.query';
import Error from '../../global_helpers/error/error.helpers';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import { Z_BINARY } from 'zlib';
import Redis from '../../config/redis';
const { promisify } = require('util');
import { IPayload } from './authentication.interface';
import Global from '../../global_helpers/global.helpers';


class AuthenticationHelper {
  AuthenticationQuery: AuthenticationQuery;
  Error: Error;
  redis_client:any;
  token_expiration:any;
  ttl:any;
  Global: any;

  constructor() {
    this.AuthenticationQuery = new AuthenticationQuery();
    this.Error = new Error();
    this.redis_client = new Redis().redis_client;
    this.token_expiration = 60 * 60; //(1 hora (el valor es en segundos))
    this.ttl = promisify(this.redis_client.ttl).bind(this.redis_client);
    this.Global = new Global();
  }

  async verifyUser(obj: any) {
    const response = await this.AuthenticationQuery.verifyCredentials(obj);
    let user: any = {};
    //console.log("respuesta login query: ", response);
    if (!response || !response.rows.length) {
      const error = { msg: 'Credenciales incorrectas!', status: 401 };
      this.Error.generate(error);
    } else if (false/*response.rows.length > 1*/) {
      //console.log("la respuesta es: : \n", response)
      const error = { msg: 'Coincide más de un usuario en la validación de la clave!' };
      this.Error.generate(error);
    } else if (response.rows.length === 1) {
      user = response.rows[0];
      //console.log("el user: ", user);
    }

    user = response.rows[0];
    //console.log("el user: ", user);

    if (!user.activo) {
      const error = { msg: 'Usuario inactivo!' };
      this.Error.generate(error);
    }

    return user;
  }

  async generarToken(usuario: any) {

    const userObject = `{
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

    console.log("usuario id: ", usuario.usuario_id, " TOKEN_SECRET: ", process.env['TOKEN_SECRET']);
    const token: string = jwt.sign({ _id: usuario.usuario_id, /*userInfo: JSON.stringify(JSON.parse(userObject))*/ }, process.env['TOKEN_SECRET'] || '', {
      expiresIn: this.token_expiration// valor en segundos 60 * 60 * 24
    });

    return await token;
  }

  async registrarEnRedis(token:string, usuario_id:any, parametrizacion:any){
    try{
      //guarda en redis el token auto expirable (como clave), con su usuario_id como valor
      const tokenCache = await this.guardarTokenCache(token, usuario_id);
      console.log("este es el token cache: ", tokenCache);
      if(tokenCache.error) { return tokenCache };
      //guarda la parametrizacion del usuario con el usuario_id como clave, fecha de logueo y boolean
      //logout, para controlar el logout por parte de usuario y por parte del cronjob
      const guardarSesionUsuario = await this.guardarSesionUsuario(parametrizacion);
      if(guardarSesionUsuario.error) { return guardarSesionUsuario } else { return {error: false, payload: guardarSesionUsuario.payload} };
    }catch(err){
      console.log("Error en registrarEnRedis: ", err);
      return { error: true, payload: err };
    }
  }

  async guardarTokenCache(token:string, usuario_id:any){
    try{
      const guardarTokenCache = await this.redis_client.setex(token, this.token_expiration, usuario_id);
    }catch(err){
      return {error:true, payload:err};
    }
    const verificarTokenCache = await this.verificarTokenCache(token);
    //retorna {error:?, payload:usuario_id_correspondiente_al_token_guardado}
    return verificarTokenCache;
  }

  async verificarTokenCache(token: string) {
    //const remaingTime = await this.ttl(token) || 0;
    //console.log("tiempo que le queda al token antes de expirar: ", remaingTime);
    //verifica que el token se encuentre registrado en el redis y retorna su valor (usuario_id)
    const obtenerValorToken = await this.redis_client.get(token)
    .then((usuario_id: any) =>{
      if(usuario_id !== null){
        console.log("se encontró el token, el usuario que le \n corresponde es: ", usuario_id)
        //retorna el usuario_id correspondiente a ese token
        return {error:false, status:1, payload:usuario_id};  
      }else{
        console.log("token no registrado...")
        return {error:true, status:2, payload:"token no registrado"}
      }
    })
    .catch((err: any) => {
      return {error:true, status:3, payload:err}
    });
    console.log("resultado retornado desde verificarTokenCache: ", obtenerValorToken);
    return obtenerValorToken;
  }

  async verificarToken(token: string) {
    //verifica la validez del token con la libreria jwt
    try {
      var tokenDecodificado: any = await jwt.verify(token, process.env['TOKEN_SECRET'] || "") as IPayload;
      return tokenDecodificado;
    } catch (err) {
      return err
    };
  }

  async guardarSesionUsuario(parametrizacion: any){
    try{
      this.redis_client.hmset(parametrizacion.rol.usuario_id, {
        'fecha_login': Date.now(),
        'logout': false,
        'parametrizacion': JSON.stringify(parametrizacion)
      });
    }catch(err){
      return {error:true, payload:err};
    }
    const obtenerSesionUsuario = await this.obtenerSesionUsuario(parametrizacion.rol.usuario_id);
    console.log("sesion usuario retorno recibido, error = ", obtenerSesionUsuario.error);
    //retorna {error:boolean, payload:usuario_id_correspondiente_al_token_guardado || el_error}
    return obtenerSesionUsuario;
  }

  async obtenerSesionUsuario(usuario_id: any){
    console.log("el usuario_id que llega: ", usuario_id);
    const sesionUsuario = await this.redis_client.hgetall(usuario_id)
    .then((_sesionUsuario:any) => {
      if(_sesionUsuario != null){
        return {error:false, payload:_sesionUsuario};
      }else{
        return {error:true, payload:null};
      }
    })
    .catch((err:any) => {
      console.log("si entra en error: ", err);
      return {error:true, payload:err};
    });
    console.log("sesion usuario antes de retornar, error = ", sesionUsuario.error);
    return sesionUsuario;
  }

  async generarObjParametrizacionUsuario(params: any) {
    var parametrizacion: any = {};

    //obtiene el rol del usuario por empresa
    const rol = await this.obtenerRolUsuarioPorEmpresa(params.empresa_id, params.usuario_id);
    //asignar el rol de usuario o retornar parametrizacion (a este punto, objeto vacío)
    //si da error, va a retornar la respuesta, que tendrá el detalle del error en su payload, sino, seguirá con los demás procesos
    if(rol.error){ return rol } else { parametrizacion.rol = rol.payload; };
    
    //obtiene los modulos del usuario 
    const listarModulosUsuario = await this.listarModulosUsuario(rol.payload.id, params.empresa_id, params.usuario_id, params.modulos);    
    //si da error, va a retornar la respuesta, que tendrá el detalle del error en su payload, sino, seguirá con los demás procesos
    if(listarModulosUsuario.error){ return listarModulosUsuario };

    //obtiene las opciones correspondientes de cada modulo
    const asignarOpcionesModulo = await this.asignarOpcionesModulo(listarModulosUsuario.payload, rol.payload.id, params.empresa_id, params.usuario_id);
    //si da error ...
    if(asignarOpcionesModulo.error){ return asignarOpcionesModulo };
  
    //obtiene las variables correspondientes a cada módulo
    const asignarVariablesModulo = await this.asignarVariablesModulo(asignarOpcionesModulo.payload); 
    //si da error ...
    if(asignarVariablesModulo.error){ return asignarVariablesModulo; }
    parametrizacion.modulos = asignarVariablesModulo.payload;
    parametrizacion.modulosJson = this.serializarJson(parametrizacion.modulos);
    
    //obtiene los centros de utilidad basado en la empresa del usuario
    const obtenerCentrosUtilidadUsuario = await this.obtenerCentrosUtilidadUsuario(params.empresa_id, params.usuario_id, false, undefined, "");
    //si da error ...
    if(obtenerCentrosUtilidadUsuario.error){ return obtenerCentrosUtilidadUsuario };
    
    //asigna las bodegas del centro de utilidad
    const obtenerBodegasCentroUtilidadUsuario = await this.obtenerBodegasCentroUtilidadUsuario(params.empresa_id, params.usuario_id, obtenerCentrosUtilidadUsuario.payload);
    if(obtenerBodegasCentroUtilidadUsuario.error){ return obtenerBodegasCentroUtilidadUsuario } else { parametrizacion.centros_utilidad = obtenerBodegasCentroUtilidadUsuario.payload; };

    //retorna la parametrización
    return {error:false, payload:parametrizacion};
  };

  permisoConexionesMultiples(parametrizacion: any){
    //verifica si el usuario está habilitado para tener multiples conexiones
    var opciones = parametrizacion.modulosJson.dashboard.opciones.sw_multiples_conexiones || false;
    return opciones;
  }

  async permitirLogin(permisoConexionesMultiples: boolean, usuario_id: any){
    //define si se loguea al usuario o no, dependiendo de su permiso de conexiones y las sesiones activas
    const obtenerSesionUsuario = await this.obtenerSesionUsuario(usuario_id);
    //no hay un usuario registrado, así que multiple o no, permite login
    if(obtenerSesionUsuario.error){ return true };
    const fechaUltimoLogin = obtenerSesionUsuario.payload.fecha_login;
    console.log("sigue, no es allí donde falla ---------------------------------");
    //tiempo transcurrido desde último login o petición (en segundos)
    const tiempoTranscurrido = (this.Global.diferenciafechaActualMs(fechaUltimoLogin)) / 1000;
    if(permisoConexionesMultiples){
      //es usuario de sesión múltiple
      console.log("usuario de sesión múltiple");
      return true;
    }else{
      //es usuario de sesión única
      console.log("tiempo de expiración = ",this.token_expiration, " tiempo transcurrido = ", tiempoTranscurrido);
      if(tiempoTranscurrido > this.token_expiration){ return true } else { return false };
    }
  }

  async eliminarToken(token: string){
    try{
      //obtener usuario id del token, para poder eliminar su hash
      const usuario_id = await this.verificarTokenCache(token);
      if(usuario_id.error){
        const resultado = ( usuario_id.status == 3 )
                          ? { error: true, payload: usuario_id.payload }
                          : { error: false, status: 1, payload: "Su sesión ya habia caducado" }
        return resultado;
      };
      console.log("verificacion de token eliminado = ", usuario_id.payload);
      
      //eliminar token (retorna 0 si no lo elimino, 1 si lo elimino);
      const eliminaToken = await this.redis_client.del(token);
      console.log("respuesta de eliminar token: ", eliminaToken);
      const resultado = ( eliminaToken == 1 )
                          ? { error: false, status: 2, payload: usuario_id.payload }
                          : { error: false, status: 1, payload: "Su sesión ya habia caducado" }
      return resultado;
    }catch(err){
      return { error: true, payload: err };
    }
    //Status de las respuestas:
    //error:false status: 1 (no se encontró el token ()ya se habia eliminado automaticamente)
    //error:false status: 2 (el token se elimino ms antes de que el comando pudiera eliminarlo)
    //error: true (ocurrio un error o al intentar obtener el token o al intentar eliminarlo)
  }

  async eliminarSesion(usuario_id: string){
    //obtener sesion de usuario mediante su usuario_id
    const sesionUsuario = await this.obtenerSesionUsuario(usuario_id);
    if(sesionUsuario.error){ return { error: false, payload: "la sesión no fue encontrada" } };
    //obtener parametrizacion
    const parametrizacion = JSON.parse(sesionUsuario.payload.parametrizacion);
    //usuario de sesion multiple??
    const permisoConexionesMultiples = await this.permisoConexionesMultiples(parametrizacion);
    const fechaUltimoLogin = sesionUsuario.payload.fecha_login;
    const tiempoTranscurrido = (this.Global.diferenciafechaActualMs(fechaUltimoLogin)) / 1000;
    //verificar si el usuario es de sesion multiple, sino eliminar la sesion
    //si es de sesion multiple y el ultimo login que hizo es mayor al tiempo de caducidad del token,
    //es porque todos los tokens logueados con esa cuenta han expirado, por tanto puede borrar la sesion de usuario
    if(!permisoConexionesMultiples || ( permisoConexionesMultiples && tiempoTranscurrido > this.token_expiration )){ 
      //borrar hash de sesion de usuario
      const eliminaSesion = await this.redis_client.del(usuario_id)
      .then( (data: any) => {
        return { error: false, payload: "Logout exitoso. Sesión eliminada correctamente" };
      })
      .catch((err: any) => {
        return { error: true, payload: "Error al intentar eliminar sesión" };
      });
      return eliminaSesion;
    }else{
      //respuesta positiva, sin borrar sesion
      return { error: false, payload: "Logout exitoso. Sesion conservada para personas logueadas actualmente con este usuario" };
    }
    console.log("tiempo trascurrido ultimo login = ", tiempoTranscurrido);
    console.log("tiempo de expiracion de token = ", this.token_expiration);
    console.log("multiple usuario = ", permisoConexionesMultiples);
  }

  /*async logout(token: string){
    const eliminarToken = await this.eliminarToken(token);
    console.log("valor de eliminar token: ", eliminarToken);

    if(eliminarToken.error){ return eliminarToken };
    if(eliminarToken.status == 1){ return eliminarToken };

    const usuario_id = eliminarToken.payload;
    console.log("este es el user_id traido en payload ", usuario_id);

    const eliminarSesion = await this.eliminarSesion(usuario_id);
    if(eliminarSesion.error){ return eliminarToken };
    //cuando elimine la sesión retorna  
    return { error: false, payload:"logout exitoso" }
  }*/




    /* ******************************************** HELPERS SECUNDARIOS ***************************************************** */

  async asignarOpcionesModulo(modulos: any, rol_id: any, empresa_id: any, usuario_id: any) {
    var opcionesObtenidas = true;
    //Itera en el array de modulos, asigna a cada modulo sus opciones o indica un error en la variable "opcionesObtenidas"
    var p_opcionesModulos = modulos.map(async (modulo:any) => {
      const opcionesModulo = await this.listarUsuarioModuloOpciones(modulo.modulo_id, rol_id, empresa_id, usuario_id, null);
      if(opcionesModulo.error){
        opcionesObtenidas = false;
        return "Error"
      }else{
        modulo.opciones = opcionesModulo.payload;
        return modulo;
      }
    });
    //resuelve el array de promesas retornado por "p_opcionesModulos"
    var opcionesModulos = await Promise.all(p_opcionesModulos);
    //Define el objeto respuesta dependiendo del éxito de todas las transacciones
    const respuesta = (opcionesObtenidas)
                      ? { error: false, payload: modulos }
                      : { error: true, payload: "Error al obtener las opciones de usuario"}
  
    return respuesta;
  }

  async asignarVariablesModulo(modulos: any) {
    var variablesObtenidas = true;
    //Itera en el array de modulos, asigna a cada modulo sus variables o indica un error en la variable "variablesObtenidas"
    var p_variablesModulos = modulos.map(async (modulo:any) => {
      const variablesModulo = await this.listarVariablesPorModulo(modulo.modulo_id);
      if(variablesModulo.error){
        variablesObtenidas = false;
        return "Error"
      }else{
        modulo.variables = variablesModulo.payload;
        return modulo;
      }
    });
    //resuelve el array de promesas retornado por "p_variablesModulos"
    var variablesModulos = await Promise.all(p_variablesModulos);
    //Define el objeto respuesta dependiendo del éxito de todas las transacciones
    const respuesta = (variablesObtenidas)
                      ? { error: false, payload: modulos }
                      : { error: true, payload: "Error al obtener las variables de usuario"}
  
    return respuesta;
  }

  async obtenerBodegasCentroUtilidadUsuario(empresa_id: any, usuario_id: any, centros: any) {
    var bodegasObtenidas = true;
    //Itera en el array de centros, asigna a cada centro sus bodegas o indica un error en la variable "bodegasObtenidas"
    var p_bodegasCentro = centros.map(async (centro:any) => {
      const bodegasCentro = await this.obtenerBodegasUsuario(centro.empresa_id, usuario_id, centro.centro_utilidad_id, empresa_id);
      if(bodegasCentro.error){
        bodegasObtenidas = false;
        return "Error"
      }else{
        centro.bodegas = bodegasCentro.payload;
        return centro;
      }
    });
    //resuelve el array de promesas retornado por "p_bodegasCentro"
    var bodegasCentro = await Promise.all(p_bodegasCentro);
    //Define el objeto respuesta dependiendo del éxito de todas las transacciones
    const respuesta = (bodegasObtenidas)
                      ? { error: false, payload: centros }
                      : { error: true, payload: "Error al obtener las bodegas de los centros de utilidad"}
  
    return respuesta;
  }

  /* ********************************************************* */

  async obtenerRolUsuarioPorEmpresa(empresa_id: any, usuario_id: any){
    const resultado = await this.AuthenticationQuery.obtenerRolUsuarioPorEmpresa(empresa_id, usuario_id)
      .then(function (resultado: any) {
        if(resultado.rows.length > 0 && !!(resultado.rows[0].id)){
          return {error:false, payload:resultado.rows[0]}
        }else{
          throw "Error al obtener el rol del usuario"
        }
      })
      .catch(function (err: any) {
        return {error:true, payload:err};
      });
    return resultado;
  }

  async listarModulosUsuario(rol_id: any, empresa_id: any, login_id: any, aliasModulos: any/*, query: any*/){
    const resultado = await this.AuthenticationQuery.listarModulosUsuario(rol_id, empresa_id, login_id, aliasModulos)
      .then(function (resultado: any) {
        return {error:false, payload:resultado.rows};
      })
      .catch(function (err: any) {
        return {error:true, payload:err};
      });
    return resultado;
  }

  async listarUsuarioModuloOpciones(modulo_id: any, rol_id: any, empresa_id: any, usuario_id: any, opcion_id: any){
    const resultado = await this.AuthenticationQuery.listarUsuarioModuloOpciones(modulo_id, rol_id, empresa_id, usuario_id, opcion_id)
      .then(function (resultado: any) {
        return {error:false, payload:resultado.rows};
      })
      .catch(function (err: any) {
        return {error:true, payload:err};
      });
      return resultado;
  }

  async listarVariablesPorModulo(modulo_id: any){
    const resultado = await this.AuthenticationQuery.listarVariablesPorModulo(modulo_id)
      .then(function (resultado: any) {
        return {error:false, payload:resultado.rows};
      })
      .catch(function (err: any) {
        return {error:true, payload:err};
      });
      return resultado;
  }

  async obtenerCentrosUtilidadUsuario(empresa_id: any, login_id: any, todosCentrosExistentes: any, pagina: any, termino: any){
    const resultado = await this.AuthenticationQuery.obtenerCentrosUtilidadUsuario(empresa_id, login_id, todosCentrosExistentes, pagina, termino)
      .then(function (resultado: any) {
        return {error:false, payload:resultado.rows};
      })
      .catch(function (err: any) {
        return {error:true, payload:err};
      });
      return resultado;
  }

  async obtenerBodegasUsuario(empresa_id: any, login_id: any, centro_utilidad_id: any, empresa_id_perfil: any){
    const resultado = await this.AuthenticationQuery.obtenerBodegasUsuario(empresa_id, login_id, centro_utilidad_id, empresa_id_perfil)
      .then(function (resultado: any) {
        return {error:false, payload:resultado.rows};
      })
      .catch(function (err: any) {
        return {error:true, payload:err};
      });
      return resultado;
  }

  async obtenerEmpresasUsuario(usuario_id:any){
    const resultado = await this.AuthenticationQuery.obtenerEmpresasUsuario(usuario_id)
    .then(resultado =>{
      if(resultado.rows.length > 0){
        return {error:false, payload:resultado.rows};
      }else{
        throw "Error al obtener las empresas del usuario";
      }
    })
    .catch(err => {
      return {error:true, payload:err};
    })
    return resultado;
  }

  async obtenerCentrosUtilidadEmpresa(empresa_id:any){
    const resultado = await this.AuthenticationQuery.obtenerCentrosUtilidadEmpresa(empresa_id)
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

  async obtenerBodegasEmpresaCentroUtilidad(empresa_id:any, centro_utilidad_id:any){
    const resultado = await this.AuthenticationQuery.obtenerBodegasEmpresaCentroUtilidad(empresa_id, centro_utilidad_id)
    .then(resultado =>{
      if(resultado.rows.length > 0){
        return {error:false, payload:resultado.rows};
      }else{
        throw "Error al obtener las bodegas por empresa y centro de utilidad";
      }
    })
    .catch(err => {
      return {error:true, payload:err};
    })
    return resultado;
  }  

  /* ************************** */
  serializarJson(modulos: any){
    var _modulos: any = {};
    for(var i in modulos){
        var modulo = modulos[i];
        _modulos[modulo.alias] = {
            "modulo_id" : modulo.modulo_id
        };
        _modulos[modulo.alias]['opciones'] = {};
        //Opciones del modulo
        for(var ii in modulo.opciones){
            var opcion = modulo.opciones[ii];
            _modulos[modulo.alias]["opciones"][opcion.alias] = Boolean(parseInt(opcion.estado_opcion_rol));
        } 
    }
    return _modulos;
  }

}

export default AuthenticationHelper;