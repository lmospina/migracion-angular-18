import { Injectable } from '@angular/core';
import ComunicacionesService from '../../comunicaciones.service';
import ApiRoutes from '../../../lib/API_routes';
import { global } from '../../../helpers_g/global';

@Injectable({
  providedIn: 'root'
})
export class T001Service {

    emp: any = JSON.parse(localStorage.getItem('data') || '{}');
    modulo: any = {...global.modulo};
    ruta: any = ApiRoutes.T001;
    global = global;

    constructor(public comunicacionesService: ComunicacionesService) { }

    async get(api, obj: any, module = null){
        let url =module ? ApiRoutes[module][api] : this.ruta[api];
        const response = await this.comunicacionesService.getRequest(url, obj, this.emp);
        return response;
    }

    async post(api, obj: any, module = null){
        console.log('api ::::::::::', api);
        if(!this.ruta[api]) console.log('this.ruta[api] ::::::::::', this.ruta[api]);


        let url =module ? ApiRoutes[module][api] : this.ruta[api];
        const response = await this.comunicacionesService.postRequests(url, obj, this.emp);
        return response;
    }

    async put(api, obj: any, id, module = null){
        let url =module ? ApiRoutes[module][api] : this.ruta[api];
        const response = await this.comunicacionesService.postRequests(url, obj, this.emp, id);
        return response;
    }
}
