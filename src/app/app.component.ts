import { Component, OnInit } from '@angular/core';
import { WsLoginService } from "./services/user/ws-login.service";

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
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
      console.log("cambió logged In");
      this.opened_ = opened_;
    })
  }

}
