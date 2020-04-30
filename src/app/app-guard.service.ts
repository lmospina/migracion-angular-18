import {
    CanActivate,
    ActivatedRouteSnapshot,
    RouterStateSnapshot,
    Router
} from '@angular/router';
import { Observable } from 'rxjs/Observable';
import { Injectable } from '@angular/core';
import { WsLoginService } from "./services/user/ws-login.service";
import { truncateSync } from 'fs';

@Injectable()
export class AuthGuard implements CanActivate{
    constructor(private WsLoginService: WsLoginService, private router: Router){

    };

    canActivate(route: ActivatedRouteSnapshot,
                state: RouterStateSnapshot):Observable<boolean> | Promise<boolean> | boolean {
        this.WsLoginService.getLoggedIn()
            .then((loggedIn : boolean)=>{
                console.log("logged in from guard -------- ", loggedIn);
                if(loggedIn){
                    return true;
                }else{
                    this.router.navigate(['/']);
                }
            });    
    }
}