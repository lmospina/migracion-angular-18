import { Injectable } from '@angular/core';
import ApiRoutes from '../../../lib/API_routes';
import  ComunicacionesService from '../../comunicaciones.service';

@Injectable({
    providedIn: 'root'
})

export class ParametrizacionProductosClientesService {
    constructor(private comunicacionesService: ComunicacionesService) { }
    
        async obtenerContrato(obj: any){
            var url = ApiRoutes.parametrizacionProductos.listarContratos;
            
            const listContra = await this.comunicacionesService.getRequest(url, obj);
            return listContra;
        }
}