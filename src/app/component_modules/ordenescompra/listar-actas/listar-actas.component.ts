import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ReplaySubject, Subject } from 'rxjs';

import { WsLoginService } from '../../../services/user/ws-login.service';
import { ListarActasService } from '../../../services/ordenescompra/listar-actas/listar-actas.service';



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
  proveedores = [];
  listadoOrdenes = [];
  proveedorSeleccionado = "";

  obtenerProveedor($event){
    //event trae todo el objeto seleccionado, no solo el id
    console.log("proveedor antes de cambiar valor ",this.proveedorSeleccionado);
    console.log("valor que llega del proveedor ",$event);
    this.proveedorSeleccionado = $event.id;
  }

  /*proveedorSeleccionado:ReplaySubject<any[]> = new ReplaySubject<any[]>(1);;
  filtroProveedor:FormControl = new FormControl();*/

  constructor(private WsLoginService:WsLoginService, private WslistarActasService:ListarActasService) { }

  subscribeOpenedMenu(){
    this.WsLoginService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
    })
  }

  obtenerProveedores(){
    this.proveedores = this.WslistarActasService.obtenerProveedores();
  }

  listarOrdenes(){
    this.listadoOrdenes = this.WslistarActasService.listarOrdenes();
  }

  ngOnInit(): void {
    this.obtenerProveedores();
    this.listarOrdenes();
    this.subscribeOpenedMenu();
  }

}
