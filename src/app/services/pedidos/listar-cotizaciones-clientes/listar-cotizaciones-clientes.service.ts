import { Injectable } from '@angular/core';
import ApiRoutes from '../../../lib/API_routes';
import  ComunicacionesService  from '../../comunicaciones.service';
import { global } from '../../../helpers_g/global';

@Injectable({
  providedIn: 'root'
})
export class ListarCotizacionesClientesService {
    opened_: any;

    constructor(public cService: ComunicacionesService) { }


    emp: any = JSON.parse(localStorage.getItem('data') || '{}');
    modulo: any = {...global.modulo};


    // async obtenerCotizaciones(obj: any){
    //   var url = ApiRoutes.getionarPedidosClientes.listarCotizaciones;
    //   const listOrdenes = await this.cService.getRequest(url, obj, this.emp);
    //   return listOrdenes;
      /*
        try{;
          if(!listOrdenes.error){
            return listOrdenes;
          }else{
            throw listOrdenes;
          }
        }catch(error){
          return { error: true, payload: error };
        }
      */
    // }

    // async cambiarEstadoCotizacion(obj: any){
    //     var url = ApiRoutes.getionarPedidosClientes.modificarEstadoCotizacion;
    //     const listOrdenes = await this.cService.postRequests(url, obj, this.emp);
    //     return listOrdenes;
    // }

    // async validarDetalleCotizacion(obj: any){
    //     var url = ApiRoutes.getionarPedidosClientes.validarDetalleCotizacion;
    //     const listaProductos = await this.cService.getRequest(url, obj, this.emp);
    //     return listaProductos;
    // }

    // async solicitarAutorizacion(obj: any){
    //     var url = ApiRoutes.getionarPedidosClientes.solicitarAutorizacion;
    //     const listaProductos = await this.cService.postRequests(url, obj, this.emp);
    //     return listaProductos;
    // }

    // async consultarEstadoCotizacion(obj: any){
    //     var url = ApiRoutes.getionarPedidosClientes.consultarEstadoCotizacion;
    //     const listaProductos = await this.cService.getRequest(url, obj, this.emp);
    //     return listaProductos;
    // }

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
}
