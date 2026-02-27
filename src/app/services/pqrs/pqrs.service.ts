import { Injectable } from '@angular/core';
import { global } from 'src/app/helpers_g/global';
import ComunicacionesService from '../comunicaciones.service';
import ApiRoutes from 'src/app/lib/API_routes';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AnyARecord } from 'dns';

@Injectable({
    providedIn: 'root',
})
export class PqrsService {
    modulo: any = { ...global.modulo };
    emp: any = JSON.parse(localStorage.getItem('data') || '{}');

    constructor(
        public comunicacionesService: ComunicacionesService,
        private http: HttpClient,
    ) {}

}
