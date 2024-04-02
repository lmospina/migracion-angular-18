import { Injectable } from '@angular/core';
import ApiRoutes from '../../../lib/API_routes';
import  ComunicacionesService  from '../../comunicaciones.service';
import { global } from '../../../helpers_g/global';

@Injectable({
  providedIn: 'root'
})
export class ListarPedidosClientesService {

    constructor(private comunicacionesService: ComunicacionesService) { }

    emp: any = JSON.parse(localStorage.getItem('data') || '{}');
    modulo: any = {...global.modulo};


    async get(api, obj: any){
        var url = ApiRoutes.getionarPedidosClientes[api];
        const listaProductos = await this.comunicacionesService.getRequest(url, obj, this.emp);
        return listaProductos;
    }

    async getPd(api, obj: any){
        var url = ApiRoutes.planillasDespacho[api];
        const listaProductos = await this.comunicacionesService.getRequest(url, obj, this.emp);
        return listaProductos;
    }

    async post(api, obj: any){
        var url = ApiRoutes.getionarPedidosClientes[api];
        const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp);
        return listaProductos;
    }


    async put(api, obj: any, id){
        console.log('id :::::::::::::', id);
        var url = ApiRoutes.getionarPedidosClientes[api];
        const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp, id);
        return listaProductos;
    }


    async obtenerPedidos(obj: any){
      var url = ApiRoutes.getionarPedidosClientes.listarPedidos;
      const pedidos = await this.comunicacionesService.getRequest(url, obj, this.emp);
      return pedidos;
    }


}
