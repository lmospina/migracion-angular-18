import { Component, OnInit, Input } from '@angular/core';
import { WsLoginService } from '../../services/user/ws-login.service';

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

  /*makeRequest(){
    console.log("DO LOGIN DESDE MAIN TOOL BAR")
    this.WsLoginService.doLogin();
  }*/

  ngOnInit(): void {
    this.WsLoginService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
    })
  }

}
