import { Component, OnInit, Input } from '@angular/core';
import { WsLoginService } from '../services/user/ws-login.service';

@Component({
  selector: 'app-main-toolbar',
  templateUrl: './main-toolbar.component.html',
  styleUrls: ['./main-toolbar.component.scss']
})
export class MainToolbarComponent implements OnInit {

  constructor(private WsLoginService:WsLoginService) { }

  @Input() loggedIn: boolean;
  @Input() opened_:  boolean;
  panelOpenState = false;
  selectedValue = "";


  logout(){
    this.WsLoginService.logout();
  }

  toggleMenu(){
    this.WsLoginService.toggleMenu(!(this.opened_))
  }

  ngOnInit(): void {
    console.log("logged In desde toolbar",this.loggedIn);
    console.log("opened_ al abrir app");
    this.WsLoginService.opened_.subscribe(opened_ => {
      console.log("cambió opened In desde TOOLBAR");
      this.opened_ = opened_;
      console.log(this.opened_);
    })
  }

}
