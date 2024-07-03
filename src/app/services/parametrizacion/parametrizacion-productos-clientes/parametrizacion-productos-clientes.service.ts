import { Injectable } from '@angular/core';
import ApiRoutes from '../../../lib/API_routes';
import  ComunicacionesService from '../../comunicaciones.service';
import { global } from '../../../helpers_g/global';

@Injectable({
    providedIn: 'root'
})

export class ParametrizacionProductosClientesService {

    constructor(private comunicacionesService: ComunicacionesService) { }

        emp: any = JSON.parse(localStorage.getItem('data') || '{}');
        modulo: any = {...global.modulo};

        async get(api, obj: any, modulo: any = 'parametrizacionProductos'){
            var url = ApiRoutes[modulo][api];
            const listaProductos = await this.comunicacionesService.getRequest(url, obj, this.emp);
            return listaProductos;
        }

        async post(api, obj: any, modulo: any = 'parametrizacionProductos'){
            var url = ApiRoutes[modulo][api];
            const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp);
            return listaProductos;
        }

        async put(api, obj: any, id, modulo: any = 'parametrizacionProductos'){
            var url = ApiRoutes[modulo][api];
            const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp, id);
            return listaProductos;
        }

}
