import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { WsLoginService } from '../../services/user/ws-login.service';
import { SismedService } from '../../services/reportes/sismed.service';

@Component({
  selector: 'app-sismed',
  templateUrl: './sismed.component.html',
  styleUrls: ['./sismed.component.scss']
})

export class SismedComponent implements OnInit {

  @Input() opened_:  boolean;
  data : any[] = [];
  ColumnWidth = {
    descripcion_producto: 300,
  };
  ColumnName = {
    descripcion_producto: "Desc Prod",
  };

  fechaInicial = ""; 
  fechaFinal = "";

  constructor(private sismedService: SismedService, private WsLoginService:WsLoginService) { }

  ngOnInit(): void {

  }

  obtenerFechaInicial($event){
    this.fechaInicial = $event
  }

  obtenerFechaFinal($event){
    this.fechaFinal = $event
  }

  generarReporte(){
    this.data = this.sismedService.generarInforme();
    //this.toggleMenu();  descomentar si se quiere que el menú se oculta al generar el reporte
  }

  toggleMenu(){
    this.WsLoginService.toggleMenu(false);
  }

}
