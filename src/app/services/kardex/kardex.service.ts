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

    listarCentrosUtilidadEmpresa(obj: any){
        let url = ApiRoutes.kardex.listarCentrosUtilidadEmpresa;
        const listarCentrosUtilidadEmpresa = this.comunicacionesService.getRequest(url, obj, this.emp)
        return listarCentrosUtilidadEmpresa
    }

    listarBodegasEmpresa(obj: any){
        let url = ApiRoutes.kardex.listarBodegasEmpresa;
        const listarBodegasEmpresa = this.comunicacionesService.getRequest(url, obj, this.emp)
        return listarBodegasEmpresa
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

    listarProductosMovimientos(obj: any){
        let url = ApiRoutes.kardex.listarProductosMovimientos;
        const listarProductosMovimientos = this.comunicacionesService.getRequest(url, obj, this.emp);
        return listarProductosMovimientos;
    }

}