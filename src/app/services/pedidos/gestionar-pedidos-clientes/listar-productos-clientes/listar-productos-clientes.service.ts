import { Injectable } from '@angular/core';
import ApiRoutes from '../../../../lib/API_routes';
import  ComunicacionesService  from '../../../comunicaciones.service';
import { global } from '../../../../helpers_g/global';

@Injectable({
  providedIn: 'root'
})
export class ListarProductosClientesService {

    constructor(public cService: ComunicacionesService) { }

    // emp: any = JSON.parse(localStorage.getItem('data') || '{}');
    // modulo: any = {...global.modulo};

    // async listarProductosClientes(obj: any){
    //     var url = ApiRoutes.getionarPedidosClientes.listarProductosClientes;
    //     const listaProductos = await this.cService.getRequest(url, obj, this.emp);
    //     return listaProductos;
    // }


    // async validacionViabilidadProducto(obj: any){
    //     var url = ApiRoutes.getionarPedidosClientes.validacionViabilidadProducto;
    //     const listaProductos = await this.cService.getRequest(url, obj, this.emp);
    //     return listaProductos;
    // }


    // async insertarCaberceraCotizacion(obj: any){
    //     var url = ApiRoutes.getionarPedidosClientes.insertarCotizacion;
    //     const listaProductos = await this.cService.postRequests(url, obj, this.emp);
    //     return listaProductos;
    // }

    // async insertarDetalleCotizacion(obj: any){
    //     var url = ApiRoutes.getionarPedidosClientes.insertarDetalleCotizacion;
    //     const listaProductos = await this.cService.postRequests(url, obj, this.emp);
    //     return listaProductos;
    // }

}

