import { Component, OnInit} from '@angular/core';
import  ComunicacionesService  from '../../../services/comunicaciones.service';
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

  constructor(private sismedService: SismedService, private comunicacionesService:ComunicacionesService, private route:ActivatedRoute) { }

  ngOnInit(): void {
    //console.log("información de la ruta ------------------");
    //console.log(this.route.snapshot);
    this.subscribeOpenedMenu();
  }

  subscribeOpenedMenu(){
    this.comunicacionesService.opened_.subscribe(opened_ => {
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
    this.comunicacionesService.toggleMenu(false);
  }

}
