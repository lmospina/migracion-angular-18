import { Injectable } from '@angular/core';
import ApiRoutes from '../../../lib/API_routes';
import  ComunicacionesService  from '../../comunicaciones.service';

@Injectable({
  providedIn: 'root'
})
export class ListarCotizacionesClientesService {

    constructor(private comunicacionesService: ComunicacionesService) { }


    emp: any = JSON.parse(localStorage.getItem('data') || '{}');


    async obtenerCotizaciones(obj: any){
      var url = ApiRoutes.getionarPedidosClientes.listarCotizaciones;
      const listOrdenes = await this.comunicacionesService.getRequest(url, obj, this.emp);
      return listOrdenes;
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
    }
}
