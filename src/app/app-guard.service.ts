import {
    CanActivate,
    ActivatedRouteSnapshot,
    RouterStateSnapshot,
    Router
} from '@angular/router';
//import { Observable } from 'rxjs/Observable';
import { Injectable } from '@angular/core';
import { WsLoginService } from "./services/user/ws-login.service";
//import { truncateSync } from 'fs';

@Injectable()
export class AuthGuard implements CanActivate{
    constructor(private WsLoginService: WsLoginService, private router: Router){

    };

    canActivate(route: ActivatedRouteSnapshot,
                state: RouterStateSnapshot):/*Observable<boolean> | Promise<boolean> |*/ boolean {
        var logged_In = !(this.WsLoginService.getLoggedIn());           
        console.log("logged in from guard -------- ", logged_In);
        if(logged_In){
            console.log("logged in es true desde GUARD");
            return true;
        }else{
            console.log("logged in es false desde GUARD");
            this.router.navigate(['no_autorizado']);
        }
  
    }
}