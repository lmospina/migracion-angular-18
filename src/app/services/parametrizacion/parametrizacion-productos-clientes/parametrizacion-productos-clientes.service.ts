import { Injectable } from '@angular/core';
import ApiRoutes from '../../../lib/API_routes';
import  ComunicacionesService from '../../comunicaciones.service';
import { global } from '../../../helpers_g/global';

@Injectable({
    providedIn: 'root'
})

export class ParametrizacionProductosClientesService {

    emp: any = JSON.parse(localStorage.getItem('data') || '{}');
    modulo: any = {...global.modulo};
    rutas: any =  ApiRoutes.parametrizacionProductos;

    constructor(private comunicacionesService: ComunicacionesService) { }

        async obtenerContrato(obj: any){
            var url = ApiRoutes.parametrizacionProductos.listarContratos;
            const listContra = await this.comunicacionesService.getRequest(url, obj);
            return listContra;
        }

        async get(api, obj: any){
            var url = this.rutas[api];
            const listaProductos = await this.comunicacionesService.getRequest(url, obj, this.emp);
            return listaProductos;
        }
    
        async post(api, obj: any){
            var url = this.rutas[api];
            const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp);
            return listaProductos;
        }
    
        async put(api, obj: any, id){
            var url = this.rutas[api];
            const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp, id);
            return listaProductos;
        }
    
        async getAth(api, obj: any){
            var url = ApiRoutes.authentication[api];
            const listaProductos = await this.comunicacionesService.getRequest(url, obj, this.emp);
            return listaProductos;
        }
}
