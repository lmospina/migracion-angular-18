import { Component } from '@angular/core';
import  ComunicacionesService  from "./services/comunicaciones.service";
import { environment } from './../environments/environment';


@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  environment = environment;
  title = 'dusoft-nuevo';
  notifications=2;
  showSpinner=false;
  opened_ = false;
  loggedIn = false;
  loader = false;

  constructor(private comunicacionesService: ComunicacionesService){}

  loadData(){
    this.showSpinner = true;
    setTimeout(()=>{
      this.showSpinner = false;
    },5000)
  }

  ngOnInit(){
    console.log("Se detonan listener desde APP (loggedIn,opened_,loader,getLoggedIn())");
    this.comunicacionesService.loggedIn.subscribe(loggedIn => {
      this.loggedIn = loggedIn;
    });
    this.comunicacionesService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
    });
    this.comunicacionesService.loader.subscribe(loader => {
      this.loader = loader;
    });
    this.comunicacionesService.getLoggedIn();
    /*this.WsLoginService.menu.subscribe(menu => {
      this.menu = menu;
    })*/
  }

}
