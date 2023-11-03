import {
    CanActivate,
    ActivatedRouteSnapshot,
    RouterStateSnapshot,
    Router
} from '@angular/router';
import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import  ComunicacionesService  from './services/comunicaciones.service';
//import { truncateSync } from 'fs';

@Injectable()
export class AuthGuard implements CanActivate{
    constructor(private comunicacionesService: ComunicacionesService, private router: Router){

    };

    canActivate(route: ActivatedRouteSnapshot,
                state: RouterStateSnapshot):Observable<any> | Promise<any> | any {
        console.log("entra en el lector de rutas (acá obtiene getLoggedIn()) app");
        var logged_In = this.comunicacionesService.getLoggedIn();
        var rutasPermitidas = this.comunicacionesService.obtenerRutasPermitidas();
        console.log('rutasPermitidas :::::::::::::::::::::::::::::::::::::', rutasPermitidas);

        if (rutasPermitidas != undefined) {
            var totalArray = rutasPermitidas.length - 1;
            //console.log(totalArray);
            //rutasPermitidas.splice(totalArray, 1);
            rutasPermitidas = rutasPermitidas.filter(item => {
                return item != "gestiontalentohumano/#/Calificaciones";
            });
            //console.log("resultado del filter que excluye ruta calificaciones ***************************** ");

            //acabas de borrar la ultima ruta, que es chat/#/ChatDusoft
            //esto ejemplificaria una ruta existente en el app, pero sin permiso de acceso
            //console.log("--------------------- rutas permitidas, ya con una eliminada",rutasPermitidas);
            var rutaActual = route.routeConfig.path.trim();
            var rutaEncontrada = !!(rutasPermitidas.find(ruta => { return ruta == rutaActual }));

            if(rutaEncontrada){
                //console.log("Ruta autorizada -------------------");
                //console.log("digitaste ruta: ",rutaActual);
                //console.log("la ruta de la que esperas match es: ",rutasPermitidas[0])
                return true;
            }else{
                //console.log("digitaste ruta: ",rutaActual);
                //console.log("la ruta de la que esperas match es: ",rutasPermitidas[0])
                this.router.navigate(['no_autorizado']);
            }
        }
    }
}
