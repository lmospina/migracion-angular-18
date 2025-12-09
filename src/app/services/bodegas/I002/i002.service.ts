import { Injectable } from '@angular/core';
import ApiRoutes from '../../../lib/API_routes';
import ComunicacionesService from '../../comunicaciones.service';



@Injectable({
  providedIn: 'root'
})
export class I002Service {
  
    emp: any = JSON.parse(localStorage.getItem('data') || '{}');

    constructor(public comunicacionesService: ComunicacionesService) { }

    async get(api, obj: any,modulo:any ='bodegas'){
        var url = ApiRoutes[modulo][api];
        const get = await this.comunicacionesService.getRequest(url, obj, this.emp);
        return get;
    }

    async post(api, obj: any, modulo:any ='bodegas'){
        var url = ApiRoutes[modulo][api];
        const post = await this.comunicacionesService.postRequests(url, obj, this.emp);
        return post;
    }

    async obtenerClientes(obj: {}){
        var url = ApiRoutes.getionarPedidosClientes.listarClientes;
        const listClientes = await this.comunicacionesService.getRequest(url, obj, this.emp);
        return listClientes;
    }
    
    async listarOrdenCompraProveedor(obj: {}){
        var url = ApiRoutes.ordenesCompra.listarOrdenCompraProveedor;
        const listOCProveedor = await this.comunicacionesService.getRequest(url, obj, this.emp);
        return listOCProveedor;
    }

    async listarLaboratorios(obj: {}){
        var url = ApiRoutes.ordenesCompra.listarLaboratorios;
        const listLaboratorio = await this.comunicacionesService.getRequest(url, obj, this.emp);
        return listLaboratorio;
    }

    async listarDetalleOrdenCompra(obj: {}){
        var url = ApiRoutes.ordenesCompra.listarDetalleOrdenCompra;
        const listDetalleOC = await this.comunicacionesService.getRequest(url, obj, this.emp);
        return listDetalleOC;
    }

    async insertarDetalleOrdenCompra(obj: {}){
        var url = ApiRoutes.ordenesCompra.insertarDetalleOrdenCompra;
        const insertDetalleOC = await this.comunicacionesService.postRequests(url, obj, this.emp);
        return insertDetalleOC;
    }

    async ingresarFactura(obj: {}){
        var url = ApiRoutes.facturacionProveedores.ingresar_factura;
        const insertDetalleOC = await this.comunicacionesService.postRequests(url, obj, this.emp);
        return insertDetalleOC;
    }
}