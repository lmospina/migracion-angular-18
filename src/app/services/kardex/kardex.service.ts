import { Injectable } from '@angular/core';
import ApiRoutes from '../../lib/API_routes';
import ComunicacionesService from '../comunicaciones.service';

@Injectable({
    providedIn: 'root'
})
export class kardexService {

    emp: any = JSON.parse(localStorage.getItem('data') || '{}');

    constructor(private comunicacionesService: ComunicacionesService) { }

    listarEmpresas(obj: any){
        let url = ApiRoutes.kardex.listarEmpresas;
        const listarEmpresas = this.comunicacionesService.getRequest(url, obj, this.emp)
        return listarEmpresas
    }

    listarExistenciasProducto(obj: any){
        let url = ApiRoutes.kardex.listarExistenciasProducto;
        const listarExistenciasProducto = this.comunicacionesService.getRequest(url, obj, this.emp);
        return listarExistenciasProducto;
    }

    listarHomologacionProductos(obj: any){
        let url = ApiRoutes.kardex.listarHomologacionProductos;
        const listarHomologacionProductos = this.comunicacionesService.getRequest(url, obj, this.emp);
        return listarHomologacionProductos;
    }

}