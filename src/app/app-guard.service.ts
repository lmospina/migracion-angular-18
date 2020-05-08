import {
    CanActivate,
    ActivatedRouteSnapshot,
    RouterStateSnapshot,
    Router
} from '@angular/router';
import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { WsLoginService } from "./services/user/ws-login.service";
//import { truncateSync } from 'fs';

@Injectable()
export class AuthGuard implements CanActivate{
    constructor(private WsLoginService: WsLoginService, private router: Router){

    };

    canActivate(route: ActivatedRouteSnapshot,
                state: RouterStateSnapshot):Observable<boolean> | Promise<boolean> | boolean {
        var logged_In = this.WsLoginService.getLoggedIn();         
        //console.log("logged in from guard -------- ", logged_In.source.value);
        var rutasPermitidas = this.WsLoginService.obtenerRutasPermitidas();
        var totalArray = rutasPermitidas.length - 1;
        console.log(totalArray);
        rutasPermitidas.splice(totalArray, 1);
        //acabas de borrar la ultima ruta, que es chat/#/ChatDusoft
        //esto ejemplificaria una ruta existente en el app, pero sin permiso de acceso
        console.log("--------------------- ",rutasPermitidas);
        var rutaActual = route.routeConfig.path;
        var rutaEncontrada_1 = !!(rutasPermitidas.find(ruta => { return ruta == rutaActual }));
        var rutaEncontrada = !!(rutasPermitidas.find(ruta => { return ruta == "chat/#/ChatDusoft" }));
        var rutaEncontrada2 = !!(rutasPermitidas.find(ruta => { return ruta == "ParametrizacionProductosClientes/#/ParametrizacionProductosClientes" }))
        console.log(rutaEncontrada);
        console.log(rutaEncontrada2);
        console.log("el route --- ", route.routeConfig.path);

        if(rutaEncontrada_1){
            console.log("Ruta autorizada -------------------");
            return true;
        }else{
            console.log("NO AUTORIZADA -------------------");
            this.router.navigate(['no_autorizado']);
        }
  
    }
}