import { Injectable } from '@angular/core';
import  ComunicacionesService  from '../../../comunicaciones.service';
import ApiRoutes from '../../../../lib/API_routes';
import { global } from '../../../../helpers_g/global';

@Injectable({
  providedIn: 'root'
})
export class AsignarPedidosFarmaciasService {

    emp: any = JSON.parse(localStorage.getItem('data') || '{}');
    modulo: any = {...global.modulo};

    constructor(public comunicacionesService: ComunicacionesService) { }

    async get(api, obj: any, module = null){
        let url =module ? ApiRoutes[module][api] : ApiRoutes.asginacionPedidos[api];
        const response = await this.comunicacionesService.getRequest(url, obj, this.emp);
        return response;
    }

    async post(api, obj: any){
        var url = ApiRoutes.asginacionPedidos[api];
        const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp);
        return listaProductos;
    }

    async put(api, obj: any, id){
        var url = ApiRoutes.asginacionPedidos[api];
        const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp, id);
        return listaProductos;
    }
}
