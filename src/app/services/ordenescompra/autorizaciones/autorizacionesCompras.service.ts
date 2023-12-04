import { Injectable } from '@angular/core';
import ApiRoutes from '../../../lib/API_routes';
import  ComunicacionesService  from '../../comunicaciones.service';

@Injectable({
    providedIn: 'root'
})
export class AutorizacionesComprasService {

    emp: any = JSON.parse(localStorage.getItem('data') || '{}');

    constructor(private comunicacionesService: ComunicacionesService) { }

    async get(api, obj: any){
        var url = ApiRoutes.ordenesCompra[api];
        const response = await this.comunicacionesService.getRequest(url, obj, this.emp);
        return response;
    }

    async post(api, obj: any){
        var url = ApiRoutes.ordenesCompra[api];
        const response = await this.comunicacionesService.postRequests(url, obj, this.emp);
        return response;
    }
    
}