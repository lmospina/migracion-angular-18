import { Injectable } from '@angular/core';
import ApiRoutes from '../../../lib/API_routes';
import  ComunicacionesService  from '../../comunicaciones.service';

@Injectable({
  providedIn: 'root'
})
export class ListarPedidosClientesService {

  constructor(private comunicacionesService: ComunicacionesService) { }


  emp: any = JSON.parse(localStorage.getItem('data') || '{}');


    async obtenerPedidos(obj: any){
      var url = ApiRoutes.getionarPedidosClientes.listarPedidos;
      const pedidos = await this.comunicacionesService.getRequest(url, obj, this.emp);
      return pedidos;
    }


}
