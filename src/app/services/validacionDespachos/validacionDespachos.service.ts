import { Injectable } from '@angular/core';
import ApiRoutes from '../../lib/API_routes';
import ComunicacionesService from '../comunicaciones.service';

@Injectable({
    providedIn: 'root'
})
export class validacionDespachosService {

    emp: any = JSON.parse(localStorage.getItem('data') || '{}');

    constructor(private comunicacionesService: ComunicacionesService) { }


    async get(api, obj: any){
        var url = ApiRoutes.kardex[api];
        const result = await this.comunicacionesService.getRequest(url, obj, this.emp);
        return result;
    }

    async post(api, obj: any){
        var url = ApiRoutes.kardex[api];
        const result = await this.comunicacionesService.postRequests(url, obj, this.emp);
        return result;
    }

    async listarOperariosBodega(obj: any){
        let url = ApiRoutes.asginacionPedidos.listarOperariosBodega
        const result = this.comunicacionesService.getRequest(url, obj, this.emp)
        return result
    }

    async obtenerClientes(obj: any){
        var url = ApiRoutes.getionarPedidosClientes.listarClientes;
        const result = await this.comunicacionesService.getRequest(url, obj, this.emp);
        return result;
    }

    // async obtenerTransportadoras(obj: any){
    //     var url = ApiRoutes.validaciondespachos.listar;
    //     const result = await this.comunicacionesService.getRequest(url, obj, this.emp);
    //     return result;
    // }
}