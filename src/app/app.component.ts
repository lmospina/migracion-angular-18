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

  constructor(private WsLoginService: WsLoginService){}

  loadData(){
    this.showSpinner = true;
    setTimeout(()=>{
      this.showSpinner = false;
    },5000)
  }

  consoleOpen(){
    console.log(this.opened_);
  }

  ngOnInit(){
    this.WsLoginService.loggedIn.subscribe(loggedIn => {
      console.log("cambió logged In");
      this.loggedIn = loggedIn;
    })
    this.WsLoginService.opened_.subscribe(opened_ => {
      console.log("cambió opened In desde APP");
      console.log(opened_);
      this.opened_ = opened_;
    })
    /*this.WsLoginService.menu.subscribe(menu => {
      console.log("acaba de cambiar el menu -----------");
      this.menu = menu;
      console.log(this.menu);
    })*/
  }

}
