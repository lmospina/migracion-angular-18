import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ReplaySubject, Subject } from 'rxjs';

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
  proveedores = [
    { name:"LABORATORIOS BAXTER SA", id:"5" },
    { name:"DIMAS SA", id:"6" },
    { name:"LABORATORIOS MANUAS SA", id:"5" },
    { name:"TECNOQUIMICAS", id:"5" },
    { name:"ACTIVE MEDICINE", id:"5" },
    { name:"LABORATORIOS BAXTER SA", id:"5" },
    { name:"DIMAS SA", id:"6" },
    { name:"LABORATORIOS MANUAS SA", id:"5" },
    { name:"TECNOQUIMICAS", id:"5" },
    { name:"ZNA", id:"5" }
  ];

  proveedorSeleccionado:ReplaySubject<any[]> = new ReplaySubject<any[]>(1);;
  filtroProveedor:FormControl = new FormControl();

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
