import { Injectable } from '@angular/core';
import { WsLoginService } from '../user/ws-login.service';

@Injectable({
  providedIn: 'root'
})
export class MenuService {
  opened_:  boolean;

  constructor(private WsLoginService:WsLoginService) { }

  subscribeOpenedMenu(){
    this.WsLoginService.opened_.subscribe(opened_ => {
      console.log('I am the king always');
      this.opened_ = opened_;
      this.resizeTable(600);
    })
  }

  resizeTable(time:number){
    console.log('I am the king always and forever');
    setTimeout(()=>window.dispatchEvent(new Event('resize')),time);
  }

}
