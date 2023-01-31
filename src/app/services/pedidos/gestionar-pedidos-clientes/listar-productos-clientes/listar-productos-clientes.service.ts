import { Injectable } from '@angular/core';
import ApiRoutes from '../../../../lib/API_routes';
import  ComunicacionesService  from '../../../comunicaciones.service';

@Injectable({
  providedIn: 'root'
})
export class ListarProductosClientesService {

    constructor(public cService: ComunicacionesService) { }

    emp: any = JSON.parse(localStorage.getItem('data') || '{}');

    async listarProductosClientes(obj: any){
        var url = ApiRoutes.getionarPedidosClientes.listarProductosClientes;
        const listaProductos = await this.cService.getRequest(url, obj, this.emp);
        return listaProductos;
    }

}

