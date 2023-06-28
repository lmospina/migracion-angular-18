import { Injectable } from '@angular/core';
import ApiRoutes from '../../../../lib/API_routes';
import  ComunicacionesService  from '../../../comunicaciones.service';
import { global } from '../../../../helpers_g/global';

@Injectable({
  providedIn: 'root'
})
export class ListarProductosFarmaciaService {

    emp: any = JSON.parse(localStorage.getItem('data') || '{}');
    modulo: any = {...global.modulo};
    rutas: any =  ApiRoutes.gestionarPedidosFarmacias;

    constructor(private cService: ComunicacionesService) { }

    async get(api, obj: any){
        var url = this.rutas[api];
        const listaProductos = await this.cService.getRequest(url, obj, this.emp);
        return listaProductos;
    }

    async post(api, obj: any){
        var url = this.rutas[api];
        const listaProductos = await this.cService.postRequests(url, obj, this.emp);
        return listaProductos;
    }

    async put(api, obj: any, id){
        var url = this.rutas[api];
        const listaProductos = await this.cService.postRequests(url, obj, this.emp, id);
        return listaProductos;
    }
}
