import { Component, OnInit } from '@angular/core';
import { WsLoginService } from '../../../services/user/ws-login.service';

@Component({
  selector: 'app-listar-actas',
  templateUrl: './listar-actas.component.html',
  styleUrls: ['./listar-actas.component.scss']
})
export class ListarActasComponent implements OnInit {

  opened_:  boolean;
  data : any[] = [];
  ColumnWidth = {
    index_col: 100,
    descripcion_producto: 300,
    mes:100
  };
  ColumnName = {
    index_col:"#",
    descripcion_producto: "Desc Prod",
  };

  constructor(private WsLoginService:WsLoginService) { }

  subscribeOpenedMenu(){
    this.WsLoginService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
    })
  }

  ngOnInit(): void {
    this.subscribeOpenedMenu();
  }

}
