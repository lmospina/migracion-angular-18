import { getLocaleNumberSymbol } from '@angular/common';
import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, RouterStateSnapshot, UrlTree, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { WsLoginService } from "./../services/user/ws-login.service";

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(private WsLoginService: WsLoginService, private router: Router){

  };


  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
      console.log("entra en el lector de rutas (acá obtiene getLoggedIn())");
      var logged_In = this.WsLoginService.getLoggedIn();
      var rutasPermitidas = this.WsLoginService.obtenerRutasPermitidas();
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
          let ruta = route.routeConfig;
          let rutaActual: any = null;
          if(ruta)
            rutaActual = ruta.path;
          if(!rutaActual)
            return false;
          else
          rutaActual =  rutaActual.trim();
          console.log('rutaActual ===================================>', rutaActual);
          var rutaEncontrada = !!(rutasPermitidas.find(ruta => { return ruta == rutaActual }));

          if(rutaEncontrada){
              //console.log("Ruta autorizada -------------------");
              //console.log("digitaste ruta: ",rutaActual);
              //console.log("la ruta de la que esperas match es: ",rutasPermitidas[0])
              return true;
          }else{
              //console.log("digitaste ruta: ",rutaActual);
              //console.log("la ruta de la que esperas match es: ",rutasPermitidas[0])

              return this.router.navigate(['no_autorizado']);;
          }
      } else
        return false;
  }

}
