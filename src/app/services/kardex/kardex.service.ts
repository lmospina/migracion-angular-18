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

    consultarExistenciasProducto(obj: any){
        let url = ApiRoutes.kardex.consultarExistenciasProducto;
        const consultarExistenciasProducto = this.comunicacionesService.postRequests(url, obj, this.emp);
        return consultarExistenciasProducto;
    }

    actualizarExistenciasProductos(obj: any){
        let url = ApiRoutes.kardex.actualizarExistenciasProductos;
        const actualizarExistenciasProductos = this.comunicacionesService.postRequests(url, obj, this.emp);
        return actualizarExistenciasProductos;
    }

    listarMovimientosLogs(obj: any){
        let url = ApiRoutes.kardex.listarMovimientosLogs;
        const listarMovimientosLogs = this.comunicacionesService.getRequest(url, obj, this.emp);
        return listarMovimientosLogs;
    }


    listarPedidosPendientesClientes(obj: any){
        let url = ApiRoutes.getionarPedidosClientes.listarPedidosPendientesByProducto
        const listarPedidosPendientesC = this.comunicacionesService.getRequest(url, obj, this.emp)
        return listarPedidosPendientesC
    }

    listarPedidosPendientesOC(obj: any){
        let url = ApiRoutes.ordenesCompra.listarOrdenesCompraPendientesByProducto
        const listarPedidosPendientesOC = this.comunicacionesService.getRequest(url, obj, this.emp)
        return listarPedidosPendientesOC
    }

    listarPedidosPendientesFarmacias(obj: any){
        let url = ApiRoutes.gestionarPedidosFarmacias.listarPedidosPendientesByProducto
        const listarPedidosPendientesOC = this.comunicacionesService.getRequest(url, obj, this.emp)
        return listarPedidosPendientesOC
    }


    //Nueva forma de consumir las api para Get y Post
    //tener en cuenta que esto se utilizara siempre y cuando sea una api de la misma linea en caso de utilizar 
    //una api de otro service utilizar la forma convencional

    async get(api, obj: any){
        var url = ApiRoutes.kardex[api];
        const listaProductos = await this.comunicacionesService.getRequest(url, obj, this.emp);
        return listaProductos;
    }

    async post(api, obj: any){
        var url = ApiRoutes.kardex[api];
        const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp);
        return listaProductos;
    }

}