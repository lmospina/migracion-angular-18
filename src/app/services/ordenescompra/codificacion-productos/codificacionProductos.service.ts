import { Injectable } from '@angular/core';
import ApiRoutes from '../../../lib/API_routes';
import  ComunicacionesService  from '../../comunicaciones.service';

@Injectable({
    providedIn: 'root'
})
export class CodificacionProductosService {

    emp: any = JSON.parse(localStorage.getItem('data') || '{}');

    constructor(private comunicacionesService: ComunicacionesService) { }

    async get(api, obj: any){
        var url = ApiRoutes.codificacionProductos[api];
        const listaProductos = await this.comunicacionesService.getRequest(url, obj, this.emp);
        return listaProductos;
    }

    async post(api, obj: any){
        var url = ApiRoutes.codificacionProductos[api];
        const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp);
        return listaProductos;
    }
    
}