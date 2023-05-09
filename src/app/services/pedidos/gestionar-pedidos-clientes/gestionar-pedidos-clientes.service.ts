import { Injectable } from '@angular/core';
import ApiRoutes from '../../../lib/API_routes';
import  ComunicacionesService  from '../../comunicaciones.service';
import { global } from '../../../helpers_g/global';

@Injectable({
  providedIn: 'root'
})
export class GestionarPedidosClientesService {


    emp: any = JSON.parse(localStorage.getItem('data') || '{}');
    modulo: any = {...global.modulo};

  constructor(private cService: ComunicacionesService) { }

    async obtenerClientes(obj: {}){
        var url = ApiRoutes.getionarPedidosClientes.listarClientes;
        const listClientes = await this.cService.getRequest(url, obj, this.emp);
        return listClientes;

    }

    listarVendedores(obj: {}){
        var url = ApiRoutes.getionarPedidosClientes.listarVendedores;
        const listClientes = this.cService.getRequest(url, obj);
        return listClientes;
    }

    listarLaboratorios(obj: {}){
        var url = ApiRoutes.getionarPedidosClientes.listarLaboratorios;
        const listClientes = this.cService.getRequest(url, obj);
        return listClientes;
    }


    async consultarDetalleCotizacion(obj: any){
        var url = ApiRoutes.getionarPedidosClientes.consultarDetalleCotizacion;
        const consultarDetalleCotizacion = await this.cService.getRequest(url, obj, this.emp);
        return consultarDetalleCotizacion;
    }

    async validarDisponibilidad(obj: any){
        var url = ApiRoutes.getionarPedidosClientes.validarDisponibilidad;
        const listaProductos = await this.cService.getRequest(url, obj, this.emp);
        return listaProductos;
    }

    async consultarCotizacion(obj: any){
        var url = ApiRoutes.getionarPedidosClientes.consultarCotizacion;
        const listaProductos = await this.cService.getRequest(url, obj, this.emp);
        return listaProductos;
    }



    async consultarPedidoMultipleCliente(obj: any){
        var url = ApiRoutes.getionarPedidosClientes.consultarPedidoMultipleCliente;
        const listaProductos = await this.cService.getRequest(url, obj, this.emp);
        return listaProductos;
    }


    async observacionCarteraCotizacion(obj: any){
        var url = ApiRoutes.getionarPedidosClientes.observacionCarteraCotizacion;
        const listaProductos = await this.cService.postRequests(url, obj, this.emp);
        return listaProductos;
    }


    async get(api, obj: any){
        var url = ApiRoutes.getionarPedidosClientes[api];
        const listaProductos = await this.cService.getRequest(url, obj, this.emp);
        return listaProductos;
    }

    async post(api, obj: any){
        var url = ApiRoutes.getionarPedidosClientes[api];
        const listaProductos = await this.cService.postRequests(url, obj, this.emp);
        return listaProductos;
    }


    async put(api, obj: any, id){
        var url = ApiRoutes.getionarPedidosClientes[api];
        const listaProductos = await this.cService.postRequests(url, obj, this.emp, id);
        return listaProductos;
    }


    async modificarDetalleCotizacion(obj: any){
        var url = ApiRoutes.getionarPedidosClientes.modificarDetalleCotizacion;
        const listaProductos = await this.cService.postRequests(url, obj, this.emp);
        return listaProductos;
    }



    async eliminarProductoCotizacion(obj: any){
        var url = ApiRoutes.getionarPedidosClientes.eliminarProductoCotizacion;
        const listaProductos = await this.cService.postRequests(url, obj, this.emp);
        return listaProductos;
    }

}
