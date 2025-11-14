import { Injectable } from '@angular/core';
import ApiRoutes from 'src/app/lib/API_routes';
import  ComunicacionesService  from '../../comunicaciones.service';
import { BaseApiService } from '../../base-api.service';

@Injectable({
    providedIn: 'root'
})
export class ListarActasService extends BaseApiService {

    constructor(
        public override csSrvc: ComunicacionesService
    ) {
        super(csSrvc, 'actasTecnicas');
    }
}
