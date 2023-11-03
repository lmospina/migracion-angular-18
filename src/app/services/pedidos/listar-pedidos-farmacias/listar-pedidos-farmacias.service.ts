import { Injectable } from '@angular/core';
import  ComunicacionesService  from '../../comunicaciones.service';
import ApiRoutes from '../../../lib/API_routes';
import { global } from '../../../helpers_g/global';

@Injectable({
  providedIn: 'root'
})
export class ListarPedidosFarmaciasService {


    emp: any = JSON.parse(localStorage.getItem('data') || '{}');
    modulo: any = {...global.modulo};

    constructor(private comunicacionesService: ComunicacionesService) { }

    async get(api, obj: any, module = null){
        if(module)
        console.log('ApiRoutes[module]', ApiRoutes[module]['imprimirDocumentoDespacho'], ApiRoutes[module].imprimirDocumentoDespacho);

        let url =module ? ApiRoutes[module][api] : ApiRoutes.gestionarPedidosFarmacias[api];
        const response = await this.comunicacionesService.getRequest(url, obj, this.emp);
        return response;
    }

    async post(api, obj: any){
        var url = ApiRoutes.gestionarPedidosFarmacias[api];
        const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp);
        return listaProductos;
    }

    async put(api, obj: any, id){
        var url = ApiRoutes.gestionarPedidosFarmacias[api];
        const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp, id);
        return listaProductos;
    }


}
