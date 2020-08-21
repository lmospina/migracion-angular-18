import { Component, OnInit } from '@angular/core';
import { WsLoginService } from "./services/user/ws-login.service";

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'dusoftNG';
  notifications=2;
  showSpinner=false;
  opened_ = false;
  loggedIn : boolean;
  loader = false;

  constructor(private WsLoginService: WsLoginService){}

  loadData(){
    this.showSpinner = true;
    setTimeout(()=>{
      this.showSpinner = false;
    },5000)
  }
  
  ngOnInit(){
    console.log("Se detonan listener desde APP (loggedIn,opened_,loader,getLoggedIn())");
    this.WsLoginService.loggedIn.subscribe(loggedIn => {
      this.loggedIn = loggedIn;
    });
    this.WsLoginService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
    });
    this.WsLoginService.loader.subscribe(loader => {
      this.loader = loader;
    });
    this.WsLoginService.getLoggedIn();
    /*this.WsLoginService.menu.subscribe(menu => {
      this.menu = menu;
    })*/
  }

}
