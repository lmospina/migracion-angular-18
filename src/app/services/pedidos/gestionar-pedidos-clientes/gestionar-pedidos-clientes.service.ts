import { Injectable } from '@angular/core';
import ApiRoutes from '../../../lib/API_routes';
import  ComunicacionesService  from '../../comunicaciones.service';

@Injectable({
  providedIn: 'root'
})
export class GestionarPedidosClientesService {


    emp: any = JSON.parse(localStorage.getItem('data') || '{}');

  constructor(private comunicacionesService: ComunicacionesService) { }

  async obtenerClientes(obj: {}){
    var url = ApiRoutes.getionarPedidosClientes.listarClientes;
    const listClientes = await this.comunicacionesService.getRequest(url, obj, this.emp);
    return listClientes;

  }

  listarVendedores(obj: {}){
    var url = ApiRoutes.getionarPedidosClientes.listarVendedores;
    const listClientes = this.comunicacionesService.getRequest(url, obj);
    return listClientes;
  }

  listarLaboratorios(obj: {}){
    var url = ApiRoutes.getionarPedidosClientes.listarLaboratorios;
    const listClientes = this.comunicacionesService.getRequest(url, obj);
    return listClientes;
  }

}
