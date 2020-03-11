import { Component, OnInit, Input } from '@angular/core';
import { WsLoginService } from '../services/user/ws-login.service';

@Component({
  selector: 'app-main-toolbar',
  templateUrl: './main-toolbar.component.html',
  styleUrls: ['./main-toolbar.component.css']
})
export class MainToolbarComponent implements OnInit {

  constructor(private WsLoginService:WsLoginService) { }

  @Input() loggedIn: boolean;
  panelOpenState = false;
  selectedValue = "";

  logout(){
    this.WsLoginService.logout();
  }

  ngOnInit(): void {
    console.log("logged In desde toolbar",this.loggedIn);
  }

}
