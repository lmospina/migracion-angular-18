import { Injectable } from '@angular/core';
import ApiRoutes from '../../lib/API_routes';
import ComunicacionesService from '../comunicaciones.service';
import Ramdom from '../../helpers_g/random';

@Injectable({
    providedIn: 'root'
})
export class OrdenesCompraService {

    emp: any = JSON.parse(localStorage.getItem('data') || '{}');

    constructor(public comunicacionesService: ComunicacionesService, private ramdom: Ramdom) { }

    async get(api, obj: any) {
        var url = ApiRoutes.ordenesCompra[api];
        const result = await this.comunicacionesService.getRequest(url, obj, this.emp);
        return result;
    }

    async post(api, obj: any) {
        var url = ApiRoutes.ordenesCompra[api];
        const result = await this.comunicacionesService.postRequests(url, obj, this.emp);
        return result;
    }

    async upload(api, obj: any) {
        var url = ApiRoutes.ordenesCompra[api];
        const result = await this.comunicacionesService.uploadRequest(url, obj, this.emp);
        return result;
    }

    /******
    obtenerAllProductsOrdenes: obtiene todos los productos para una orden
    Variables:
      listAllProductsOrdenes: contiene todos los productos para una orden
    ******/
    async obtenerAllProductsOrdenes(obj: any) {
        var url = ApiRoutes.ordenesCompra.listarAllProductsOrdenes;
        const listAllProductsOrdenes = await this.comunicacionesService.getRequest(url, obj, this.emp);
        try {
            ;
            if (!listAllProductsOrdenes.error) {
                return listAllProductsOrdenes;
            } else {
                throw listAllProductsOrdenes.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

    async obtenerOrdenes(obj: any) {
        var url = ApiRoutes.ordenesCompra.listarOrdenes;
        const listOrdenes = await this.comunicacionesService.getRequest(url, obj, this.emp);
        try {
            ;
            if (!listOrdenes.error) {
                return listOrdenes;
            } else {
                throw listOrdenes.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

    /******
    obtenerOrdenesCompras: obtiene las ordenes de compra
    Variables:
      listOrdenesCompras: contiene todas las ordenes de compra
    ******/
    async obtenerOrdenesCompras(filtro: string, codigo_proveedor_id = null) {
        console.log("codigo_proveedor_id", codigo_proveedor_id);
        if (codigo_proveedor_id !== null) {
            var url = ApiRoutes.ordenesCompra.listarOrdenesCompras;
            var obj = {
                bloquearestado: false,
                empresaId: JSON.parse(localStorage.getItem("data") || '{}').empresa_id,
                centroUtilidad: JSON.parse(localStorage.getItem("data") || '{}').centro_utilidad_id,
                filtro: filtro,
                codigo_proveedor_id: codigo_proveedor_id
            };
            const listOrdenesCompras = await this.comunicacionesService.getRequest(url, obj, this.emp);
            try {
                if (!listOrdenesCompras.error) {
                    return listOrdenesCompras;
                } else {
                    throw listOrdenesCompras.payload;
                }
            } catch (error) {
                return { error: true, payload: error };
            }
        }
        return { error: true, payload: "Error al obtener los productos por recepcion" };
    }

    /******
    obtenerBodegas: obtiene todas las bodegas
    Variables:
      listBodegas: contiene todos las bodegas
    ******/
    async obtenerBodegas(obj: string) {
        var url = ApiRoutes.ordenesCompra.listarBodegas;
        var data = { obj: obj };
        const listBodegas = await this.comunicacionesService.getRequest(url, data, this.emp);
        try {
            ;
            if (!listBodegas.error) {
                return listBodegas;
            } else {
                throw listBodegas.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

    /******
    obtenerUndNegocios: obtiene todas las unidades de negocio
    Variables:
      listUndNegocios: contiene todos las las unidades de negocios
    ******/
    async obtenerUndNegocios(obj) {
        var url = ApiRoutes.ordenesCompra.listarUndNegocios;
        var data = { empresa_id: obj };
        const listUndNegocios = await this.comunicacionesService.getRequest(url, data, this.emp);
        try {
            ;
            if (!listUndNegocios.error) {
                return listUndNegocios;
            } else {
                throw listUndNegocios.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

    /******
    obtenerLaboratorios: obtiene todos los laboratorios
    Variables:
      listLaboratorio: contiene todos los laboratorios
    ******/
    async obtenerLaboratorios(obj: string) {
        var url = ApiRoutes.ordenesCompra.listarLaboratorios;
        var data = { obj: obj };
        const listLaboratorio = await this.comunicacionesService.getRequest(url, data, this.emp);
        try {
            ;
            if (!listLaboratorio.error) {
                return listLaboratorio;
            } else {
                throw listLaboratorio.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

    /******
    obtenerProveedores: obtiene todos los proveedores
    Variables:
      listProveedores: contiene todos los poveedores
    ******/
    async obtenerProveedores(obj: string) {
        var url = ApiRoutes.ordenesCompra.listarProveedores;
        var data = {
            obj: obj,
            empresaId: JSON.parse(localStorage.getItem("data") || '{}').empresa_id
        };
        const listProveedores = await this.comunicacionesService.getRequest(url, data, this.emp);
        try {
            ;
            if (!listProveedores.error) {
                return listProveedores;
            } else {
                throw listProveedores.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

    /******
    obtenerTransportadores: obtiene todas las transportadoras
    Variables:
      listTransportadoras: contiene todas las transportadoras
    ******/
    async obtenerTransportadores(obj: string) {
        var url = ApiRoutes.ordenesCompra.listarTransportadoras;
        var data = { obj: obj };
        const listTransportadoras = await this.comunicacionesService.getRequest(url, data, this.emp);
        try {
            ;
            if (!listTransportadoras.error) {
                return listTransportadoras;
            } else {
                throw listTransportadoras.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

    /******
    obtenerNovedades: obtiene todas las novedades
    Variables:
      listNovedades: contiene todas las novedades
    ******/
    async obtenerNovedades() {
        var url = ApiRoutes.ordenesCompra.listarNovedades;
        var data = {};
        const listNovedades = await this.comunicacionesService.getRequest(url, data, this.emp);
        try {
            ;
            if (!listNovedades.error) {
                return listNovedades;
            } else {
                throw listNovedades.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

    /******
    listarUndNegocios: lista los datos de las unidades de negocio que se muestran en pantalla
    Variables:
      listUndNegocio: contiene los datos que se muestran en pantalla de las unidades de negocio
    ******/
    listarUndNegocios(obj: any) {
        var listUndNegocio = [];
        if (obj.error)
            return listUndNegocio;
        for (var data of obj.payload) {
            listUndNegocio.push({
                name: data.codigo_unidad_negocio + " - " + data.descripcion,
                id: data.codigo_unidad_negocio
            });
        }
        return listUndNegocio;
    }

    //-----Se modifica
    /******
    listarBodegas: lista los datos de las bodegas que se muestran en pantalla
    Variables:
      listBodega: contiene los datos que se muestran en pantalla de las bodegas
    ******/
    listarBodegas(obj: any) {
        var listBodega = [];
        if (obj.error)
            return listBodega;
        for (var data of obj.payload) {
            listBodega.push({
                name: data.nombre_tercero + " - " + data.direccion,
                id: data.tercero_id,
                tipoIdTercero: data.tipo_id_tercero
            });
        }
        return listBodega;
    }

    /******
    listarproveedores: lista los datos del proveedor que se muestran en pantalla
    Variables:
      listProveedor: contiene los datos que se muestran en pantalla de los proveedores
    ******/
    listarproveedores(obj: any) {
        var listProveedor = [];
        if (obj.error)
            return listProveedor;
        for (var data of obj.payload) {
            listProveedor.push({
                name: data.nombre_proveedor,
                id: data.codigo_proveedor_id
            });
        }
        return listProveedor;
    }

    /******
    listarAllProductsOrdenes: lista los datos de los poductos a buscar que se muestran en pantalla
    Variables:
      listAllProductsOrdenes: contiene los datos que se muestran en pantalla de los productos a buscar
    ******/
    listarAllProductsOrdenes(obj: any) {
        var listAllProductsOrdenes = [];
        if (obj.error)
            return listAllProductsOrdenes;
        for (var data of obj.payload) {
            listAllProductsOrdenes.push({
                codigo_producto: data.codigo_producto,
                descripcion_producto: data.descripcion_producto,
                ultima_compra: data.costo_ultima_compra,
                cantidad: data.cantidad,
                opciones: "dft_action",
                sw_regulado: data.sw_regulado,
                tiene_valor_pactado: data.tiene_valor_pactado,
                cantidades: data.cantidades,
                iva: data.iva,
                precio_regulado: data.precio_regulado,
                estado_invima: data.estado_invima,
                codigo_invima: data.codigo_invima,
                estado: data.estado,
            });
        }
        return listAllProductsOrdenes;
    }

    /******
    listarLaboratorios: lista los datos de los laboratorios que se muestran en pantalla
    Variables:
      listLaboratorio: contiene los datos que se muestran en pantalla de los laboratorios
    ******/
    listarLaboratorios(obj: any) {
        var listLaboratorio = [];
        if (obj.error)
            return listLaboratorio;
        for (var data of obj.payload) {
            listLaboratorio.push({
                name: data.descripcion_laboratorio,
                id: data.laboratorio_id
            });
        }
        return listLaboratorio;
    }

    /******
    listartransportadoras: lista los datos de la transportadora que se muestran en pantalla
    Variables:
      listTransportadora: contiene los datos que se muestran en pantalla de la transportadora
    ******/
    listartransportadoras(obj: any) {
        var listTransportadora = [];
        if (obj.error)
            return listTransportadora;
        for (var data of obj.payload.rows) {
            listTransportadora.push({
                name: data.descripcion,
                id: data.id
            });
        }
        return listTransportadora;
    }

    /******
    listarnovedades: lista los datos de las novedades que se muestran en pantalla
    Variables:
      listNovedad: contiene los datos que se muestran en pantalla de las novedades
    ******/
    listarnovedades(obj: any) {
        var listNovedad = [];
        if (obj.error)
            return listNovedad;
        for (var data of obj.payload) {
            listNovedad.push({
                name: data.descripcion,
                id: data.id
            });
        }
        return listNovedad;
    }

    /******
    listarProuctosRecepcionesData: lista los datos de los productos de recepcion que se muestran en pantalla
    Variables:
      listproductsRecepcion: contiene los datos que se muestran en pantalla de los productos de recepcion
    ******/
    listarProuctosRecepcionesData(obj: any) {
        var listproductsRecepcion = [];
        if (obj.error)
            return listproductsRecepcion;
        for (var data of obj.payload.rows) {
            listproductsRecepcion.push({
                descripcion: data.descripcion_producto,
                cantidad: data.cantidad_solicitada,
                pendiente: data.cantidad_pendiente,
                recibida: data.cantidad_solicitada - data.cantidad_pendiente,
                novedad: data.descripcion_novedad,
                opciones: "dft_action"
            });
        }
        return listproductsRecepcion;
    }

    /******
    listarOrdenesCompras: lista los datos de las ordenes de compra que se muestran en pantalla
    Variables:
      listOrdenCompra: contiene los datos que se muestran en pantalla de las ordenes de compra
    ******/
    listarOrdenesCompras(obj: any) {
        var listOrdenCompra = [];
        if (obj.error)
            return listOrdenCompra;
        for (var data of obj.payload) {
            listOrdenCompra.push({
                name: data.numero_orden.toString(),
                id: data.numero_orden
            });
        }
        return listOrdenCompra;
    }

    //-------NUEVOS SERVICIOS

    /******
    obtenerDetalleOrdenCompra: obtiene el detalle de los productos por orden de compra
    Variables:
      listaDetalleOrdenCompra: contiene el detalle de los productos por orden de compra
    ******/
    async obtenerDetalleOrdenCompra(obj: any) {
        var url = ApiRoutes.ordenesCompra.listaDetalleOrdenCompra;
        const listDetalleOrdenCompra = await this.comunicacionesService.getRequest(url, obj, this.emp);
        try {
            ;
            if (!listDetalleOrdenCompra.error) {
                return listDetalleOrdenCompra;
            } else {
                throw listDetalleOrdenCompra.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

    /******
    listaDetalleOrdenCompra: lista los datos de los poductos a buscar que se muestran en pantalla
    Variables:
      listaDetalleOrdenCompra: contiene los datos que se muestran en pantalla de los productos a buscar
    ******/
    listaDetalleOrdenCompra(obj: any) {
        var listDetalleOrdenCompra = [];
        if (obj.error)
            return listDetalleOrdenCompra;
        for (var data of obj.payload) {
            listDetalleOrdenCompra.push({
                codigo_producto: data.codigo_producto,
                descripcion_producto: data.descripcion_producto,
                politicas: "",
                cantidad_solicitada: data.cantidad_solicitada,
                cantidad_pendiente: data.cantidad_pendiente,
                iva: data.porc_iva,
                ultima_compra: data.valor,
                opciones: "dft_action",
                item_id: data.item_id,
                item_id_compras: data.item_id_compras,
                orden: data.numero_orden,
                cantidad_recibida: data.cantidad_recibida,
                subtotal: data.subtotal,
                valor_iva: data.valor_iva,
                total: data.total,
                observacion: data.observacion,
                nombre_tercero: data.nombre_tercero,
                condicion1: data.condicion1,
                condicion2: data.condicion2,
                negociacion: data.negociacion,
            });
        }
        return listDetalleOrdenCompra;
    }

    /******
    obteneProductOrdenes: obtiene el detalle de un producto para una orden
    Variables:
      listaProductOrdenes: contiene el detalle de un producto para una orden
    ******/
    async obteneProductOrdenes(obj: any) {
        var url = ApiRoutes.ordenesCompra.listaProductOrdenes;
        const listProductOrdenes = await this.comunicacionesService.getRequest(url, obj, this.emp);
        try {
            ;
            if (!listProductOrdenes.error) {
                return listProductOrdenes;
            } else {
                throw listProductOrdenes.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

    /******
    listaProductOrdenes: lista los datos de los poductos a buscar que se muestran en pantalla
    Variables:
      listaProductOrdenes: contiene los datos que se muestran en pantalla de los productos a buscar
    ******/
    listaProductOrdenes(obj: any) {
        var listProductOrdenes = [];
        if (obj.error)
            return listProductOrdenes;
        for (var data of obj.payload) {
            listProductOrdenes.push({
                codigo_producto: data.codigo_producto,
                descripcion_producto: data.descripcion_producto,
                iva: data.iva,
                ultima_compra: data.costo_ultima_compra,
                cantidad: data.cantidades,
                presentacion: data.presentacion
            });
        }
        return listProductOrdenes;
    }

    /******
    insertarOrdenCompra: Inserta un nuevo codigo de orden de compra
    Variables:
      listInsertOrdenCompra: contiene la respuesta del insert
    ******/
    async insertarOrdenCompra(obj: any) {
        var url = ApiRoutes.ordenesCompra.insertarOrdenCompraDetalle;
        const listInsertOrdenCompra = await this.comunicacionesService.postRequest(url, obj, this.emp);
        try {
            ;
            if (!listInsertOrdenCompra.error) {
                return listInsertOrdenCompra;
            } else {
                throw listInsertOrdenCompra.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

    /******
    insertarOrdenCompraDetalle: lista los datos de los productos de recepcion que se muestran en pantalla
    Variables:
      listInsertOrdenCompra: contiene los datos que se muestran en pantalla de los productos de recepcion
    ******/
    insertarOrdenCompraDetalle(obj: any) {
        var listInsertOrdenCompra = [];
        if (obj.error)
            return listInsertOrdenCompra;
        var data = obj.payload
        listInsertOrdenCompra.push({
            orden_pedido_id: data
        });
        return listInsertOrdenCompra;
    }

    /******
    insertarProductoOrdenC: Inserta un nuevo codigo de orden de compra
    Variables:
      listinsertarProductoOrdenC: contiene la respuesta del insert
    ******/
    async insertarProductoOrdenC(obj: any) {
        var url = ApiRoutes.ordenesCompra.insertarProductoOrdenCompra;
        const listinsertarProductoOrdenC = await this.comunicacionesService.postRequest(url, obj, this.emp);
        try {
            ;
            if (!listinsertarProductoOrdenC.error) {
                return listinsertarProductoOrdenC;
            } else {
                throw listinsertarProductoOrdenC.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

    /******
    updateDetalleOrdenCompra: Actualiza los productos de la orden de compra
    Variables:
      updateProducto: Contiene el resultado si fue exitosa la ejecucion
    ******/
    async updateDetalleOrdenCompra(obj: any) {
        var url = ApiRoutes.ordenesCompra.updateDetalleOrdenCompra;
        const updateProducto = await this.comunicacionesService.postRequest(url, obj, this.emp);
        try {
            ;
            if (!updateProducto.error) {
                return updateProducto;
            } else {
                throw updateProducto.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

    /******
    eliminarProductoOrdenCompra: Eliminar producto seleccionado de orden de compra
    Variables:
      deleteProducto: Contiene el resultado si fue exitosa la ejecucion
    ******/
    async eliminarProductoOrdenCompra(obj: any) {
        var url = ApiRoutes.ordenesCompra.eliminarProductoOrdenCompra;
        const deleteProducto = await this.comunicacionesService.postRequest(url, obj, this.emp);
        try {
            ;
            if (!deleteProducto.error) {
                return deleteProducto;
            } else {
                throw deleteProducto.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

    /******
    enviarCorreo: Obtiene datos para envio de correo
    Variables:
      enviarCorreos: Contiene el resultado al enviar el correo
    ******/
    // async enviarCorreo(to: any, ruta_archivo:any, nombre_archivo: any, subject: any, mensaje: any, emailContestar: any){
    async enviarCorreo(obj: any) {
        var url = ApiRoutes.ordenesCompra.enviarCorreo;
        const enviarCorreos = await this.comunicacionesService.postRequest(url, obj, this.emp);
        try {
            ;
            if (!enviarCorreos.error) {
                return enviarCorreos;
            } else {
                throw enviarCorreos.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }


    /******
    updateEstadoOrdenCompra: Obtiene datos para actualizar estado orden de compra
    Variables:
      updateEstadoOrdenCompra: Contiene el resultado de actualizar el estado OC
    ******/
    async updateEstadoOrdenCompra(codigoOrdenCompra: any, estadoSeleccion: any) {
        var url = ApiRoutes.ordenesCompra.updateEstadoOrdenCompra;
        var data = {
            idOrdenCompra: codigoOrdenCompra,
            estado: estadoSeleccion
        }
        const updateEstadoOrdenCompra = await this.comunicacionesService.postRequest(url, data, this.emp);
        try {
            ;
            if (!updateEstadoOrdenCompra.error) {
                return updateEstadoOrdenCompra;
            } else {
                throw updateEstadoOrdenCompra.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

    /******
    insertarOrdenCompraLogs: obtiene los datos que se insertaran como logs de la OC
    Variables:
      insertarOrdenCompraLogs: contiene los datos que se muestran en pantalla de los productos de recepcion
    ******/
    async insertarOrdenCompraLogs(obj: any) {
        var url = ApiRoutes.ordenesCompra.insertarOrdenCompraLogs;
        const insertarOrdenCompraLogs = await this.comunicacionesService.postRequest(url, obj, this.emp);
        try {
            ;
            if (!insertarOrdenCompraLogs.error) {
                return insertarOrdenCompraLogs;
            } else {
                throw insertarOrdenCompraLogs.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

    /******
    obtenerLogsOrdenesCompras: obtiene los datos a enviar a consultar
    Variables:
      listarLogsOrdenesCompras: contiene el log detallado de las ordenes de compra
    ******/
    async obtenerLogsOrdenesCompras(obj: any) {
        var data = { obj: obj };
        var url = ApiRoutes.ordenesCompra.listarLogsOrdenesCompras;
        const listarLogsOrdenesCompras = await this.comunicacionesService.getRequest(url, data, this.emp);
        try {
            ;
            if (!listarLogsOrdenesCompras.error) {
                return listarLogsOrdenesCompras;
            } else {
                throw listarLogsOrdenesCompras.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

    /******
    listarLogsOrdenesCompras: obtiene la respuesta de los datos consultados
    Variables:
      listarLogsOrdenesCompras: contiene los datos que se muestran en pantalla de los productos de recepcion
    ******/
    async listarLogsOrdenesCompras(obj: any) {
        var listarLogsOrdenesCompras = [];
        if (obj.error)
            return listarLogsOrdenesCompras;
        for (var data of obj.payload) {
            listarLogsOrdenesCompras.push({
                orden_compra_id: data.orden_compra_id,
                usuario: data.usuario,
                fecha: data.fecha,
                funcion: data.detalle,
                codigo_producto: data.codigo_producto,
                anterior: data.anterior,
                actual: data.actual
            });
        }
        return listarLogsOrdenesCompras;
    }

    /******
    listarOrdenCompra: obtiene los datos para enviar a la consulta
    Variables:
      listarOrdenCompra: contiene la orden compra consultada
    ******/
    async listarOrdenCompra(obj: any) {
        var url = ApiRoutes.ordenesCompra.listarOrdenCompra;
        console.log();

        const listarOrdenCompra = await this.comunicacionesService.getRequest(url, obj, this.emp);
        try {
            ;
            if (!listarOrdenCompra.error) {
                return listarOrdenCompra;
            } else {
                throw listarOrdenCompra.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

    /******
    generarPdf: obtiene los datos para iniciar con la creacion del PDF
    Variables:
      pdfCreat: contiene la respuesta de la creacion del pdf mas el nomrbre de este
    ******/
    async generarPdf(obj: any) {
        var url = ApiRoutes.ordenesCompra.generarPdf;
        const pdfCreat = await this.comunicacionesService.postRequest(url, obj, this.emp)
        try {
            ;
            if (!pdfCreat.error) {
                return pdfCreat;
            } else {
                throw pdfCreat.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

    /******
    subirArchivoOrdenes: obtiene los datos del archivo cargado al sistema
    Variables:
      subirArchivoOrdenes: contiene la respuesta de la insersion de informacion proveniente del archivo cargado
    ******/
    async subirArchivoOrdenes(obj: any) {
        var url = ApiRoutes.ordenesCompra.subirArchivoOrdenes;
        const subirArchivoOrdenes = await this.comunicacionesService.postRequest(url, obj, this.emp);
        try {
            ;
            if (!subirArchivoOrdenes.error) {
                return subirArchivoOrdenes;
            } else {
                throw subirArchivoOrdenes.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

    /******
    listarObservaciones: Obtiene los datos a enviar en la consulta
    Variables:
      listarObservaciones: contiene la respuesta de la insersion de informacion proveniente del archivo cargado
    ******/
    async listarObservaciones() {
        var url = ApiRoutes.ordenesCompra.listarObservaciones;
        const listarObservaciones = await this.comunicacionesService.getRequest(url, this.emp);
        try {
            ;
            if (!listarObservaciones.error) {
                return listarObservaciones;
            } else {
                throw listarObservaciones.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

    /******
    listarDetalleOrdenCompraConNovedades: Obtiene los datos a enviar en la consulta
    Variables:
      listarDetalleOrdenCompraConNovedades: contiene el detalle de las novedades x Orden de compra
    ******/
    async listarDetalleOrdenCompraConNovedades(obj: any) {
        var url = ApiRoutes.ordenesCompra.listarDetalleOrdenCompraConNovedades;
        const listarDetalleOrdenCompraConNovedades = await this.comunicacionesService.getRequest(url, obj, this.emp);
        try {
            ;
            if (!listarDetalleOrdenCompraConNovedades.error) {
                return listarDetalleOrdenCompraConNovedades;
            } else {
                throw listarDetalleOrdenCompraConNovedades.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

    /******
    eliminarNovedad: Obtiene los datos para realizar el delete
    Variables:
      deleteNovedad: Contiene la respuesta del delete de la novedad x producto
    ******/
    async eliminarNovedad(obj: any) {
        var url = ApiRoutes.ordenesCompra.eliminarNovedad;
        const deleteNovedad = await this.comunicacionesService.postRequest(url, obj, this.emp);
        try {
            ;
            if (!deleteNovedad.error) {
                return deleteNovedad;
            } else {
                throw deleteNovedad.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

    /******
    gestionarNovedades: Obtiene los datos para realizar creacion o modificacion de las novedades
    Variables:
      gestionarNovedades: Contiene la respuesta de la creacion o modificacion de las novedades
    ******/
    async gestionarNovedades(obj: any) {
        var url = ApiRoutes.ordenesCompra.gestionarNovedades;
        const gestionarNovedades = await this.comunicacionesService.postRequest(url, obj, this.emp)
        try {
            ;
            if (!gestionarNovedades.error) {
                return gestionarNovedades;
            } else {
                throw gestionarNovedades.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

    /******
    cargarArchivoNovedades: Obtiene los datos en formulario para cargar archivos al servidor
    Variables:
      cargarArchivoNovedades: Contiene la respuesta de la creacion o modificacion de las novedades
    ******/
    async cargarArchivoNovedades(obj) {
        const formData = new FormData();
        let url = ApiRoutes.ordenesCompra.cargarArchivoNovedades;

        for (let i = 0; i < obj.archivo.length; i++) {
            let nombreArchivo = 'NOC_' + this.ramdom.string(3) + '-' + this.ramdom.string(3) + '-' + this.ramdom.string(3) + obj.formato

            formData.append('files', obj.archivo[i], nombreArchivo);
            formData.append('nameFile', nombreArchivo)
            formData.append('novedadId', obj.novedadId)
            formData.append('rutaCargue', obj.rutaCargue)
        }

        // const cargarArchivoNovedades = await this.comunicacionesService.uploadRequest(url, formData, this.emp);
        // try {
        //     ;
        //     if (!cargarArchivoNovedades.error) {
        //         return cargarArchivoNovedades;
        //     } else {
        //         throw cargarArchivoNovedades.payload;
        //     }
        // } catch (error) {
        //     return { error: true, payload: error };
        // }
    }

    /******
    cargarArchivoNovedadesBase64: Obtiene los datos a enviar en la consulta
    Variables:
      cargarArchivoNovedadesBase64: Contiene la respuesta de la creacion o modificacion de las novedades
    ******/
    async cargarArchivoNovedadesBase64(obj) {
        console.log(obj)
        const formData = new FormData();
        let url = ApiRoutes.ordenesCompra.cargarArchivoNovedades;

        formData.append('files', obj.pdfBase64);
        formData.append('nameFile', obj.nombreArchivo)
        formData.append('novedadId', obj.novedadId)
        formData.append('rutaCargue', obj.rutaCargue)

        // formData.forEach((value, key) => {
        //     console.log(`${key}: ${value}`);
        // });
        const cargarArchivoNovedades = await this.comunicacionesService.uploadRequest(url, formData, this.emp);
        try {
            ;
            if (!cargarArchivoNovedades.error) {
                return cargarArchivoNovedades;
            } else {
                throw cargarArchivoNovedades.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

    /*******
    listarArchivoNovedadProducto: Obtiene los datos a enviar en la consulta
    Variables:
      listarArchivoNovedadProducto: contiene la respuesta de la insersion de informacion proveniente del archivo cargado
    ******/
    async listarArchivoNovedadProducto(obj: any) {
        var url = ApiRoutes.ordenesCompra.listarArchivoNovedadProducto;
        const gestionarNovedades = await this.comunicacionesService.getRequest(url, obj, this.emp)
        try {
            ;
            if (!gestionarNovedades.error) {
                return gestionarNovedades;
            } else {
                throw gestionarNovedades.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

    async listarArchivosOrden(obj: any) {
        var url = ApiRoutes.ordenesCompra.listarArchivosOrden;
        const archivos = await this.comunicacionesService.getRequest(url, obj, this.emp)
        try {
            ;
            if (!archivos.error) {
                return archivos;
            } else {
                throw archivos.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

    async traerPDFArchivo(obj: any) {
        var url = ApiRoutes.ordenesCompra.traerPDFArchivo;
        const archivos = await this.comunicacionesService.getRequest(url, obj, this.emp)
        try {
            ;
            if (!archivos.error) {
                return archivos;
            } else {
                throw archivos.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

}
