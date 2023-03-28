import { Injectable } from '@angular/core';
import ApiRoutes from '../../../lib/API_routes';
import  ComunicacionesService  from '../../comunicaciones.service';

@Injectable({
    providedIn: 'root'
})
export class CodificacionProductosService {

    emp: any = JSON.parse(localStorage.getItem('data') || '{}');

    
    
}