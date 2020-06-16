import { Component, OnInit} from '@angular/core';
import { WsLoginService } from '../../../services/user/ws-login.service';
import { SismedService } from '../../../services/reportes/sismed.service';
import { ActivatedRoute } from "@angular/router";

@Component({
  selector: 'app-sismed',
  templateUrl: './sismed.component.html',
  styleUrls: ['./sismed.component.scss']
})

export class SismedComponent implements OnInit {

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

  fechaInicial = ""; 
  fechaFinal = "";

  constructor(private sismedService: SismedService, private WsLoginService:WsLoginService, private route:ActivatedRoute) { }

  ngOnInit(): void {
    //console.log("información de la ruta ------------------");
    //console.log(this.route.snapshot);
    this.subscribeOpenedMenu();
  }

  subscribeOpenedMenu(){
    this.WsLoginService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
    })
  }
  
  obtenerFechaInicial($event){
    this.fechaInicial = $event;
  }

  obtenerFechaFinal($event){
    this.fechaFinal = $event;
  }

  generarReporte(){
    this.data = this.sismedService.generarInforme();
    //this.toggleMenu();  descomentar si se quiere que el menú se oculta al generar el reporte
  }

  toggleMenu(){
    this.WsLoginService.toggleMenu(false);
  }

}
