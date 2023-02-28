import { Injectable } from '@angular/core';
import ApiRoutes from '../../../lib/API_routes';
import  ComunicacionesService  from '../../comunicaciones.service';
import { global } from '../../../helpers_g/global';

@Injectable({
  providedIn: 'root'
})
export class ListarPedidosClientesService {

    constructor(private comunicacionesService: ComunicacionesService) { }


    emp: any = JSON.parse(localStorage.getItem('data') || '{}');
    modulo: any = {...global.modulo};


    async obtenerPedidos(obj: any){
      var url = ApiRoutes.getionarPedidosClientes.listarPedidos;
      const pedidos = await this.comunicacionesService.getRequest(url, obj, this.emp);
      return pedidos;
    }


}
