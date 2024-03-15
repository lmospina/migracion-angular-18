import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Subscription } from 'rxjs';
import Tabla from 'src/app/helpers_g/tabla';
import { StepService } from 'src/app/services/step-service.service';

@Component({
  selector: 'app-ajustar-precio-abc1',
  templateUrl: './ajustar-precio-abc1.component.html',
  styleUrls: ['./ajustar-precio-abc1.component.scss']
})
export class AjustarPrecioAbc1Component implements OnInit {
  
 

  listarAgrupar:any = [];
  subscription: Subscription;
   
  colums: any = { ...this.tabla.columnas };
  config  = {ctrl: this};
  constructor(
    public tabla: Tabla,
    private stepService: StepService,
    public dialog: MatDialog,

  ) { }

  async modal_modificar_producto(row){
    console.log("row de modal_modificar_producto >>> ", row);
    // const dialogRef = this.dialog.open(DialogConfirmComponent, {
    //   panelClass: 'modal-xs'
    // });
    
  }

  ngOnInit(): void {


    this.subscription = this.stepService.documentosAjustes$.subscribe(data => {
      console.log("veamos el bendito data >>>> ", data);
      this.listarAgrupar= data.listarAgrupar;
      this.inicializarTabla();
    });
  }


  inicializarTabla() {
    let columns: any = [
      { name: 'Codigo', prop: 'codigo_producto', width: 250 },
      { name: 'Producto', prop: 'descripcion', width: 450 },
      { name: 'Costo', prop: 'costo', width: 250 },
      { name: 'Ultima Compra', prop: 'costo_ultima_compra', width: 250 },
      { name: 'Stock', prop: 'existencia', width: 250 },
      { name: 'Modificar', prop: '', width: 250 },

    ];
    this.colums.cols = columns;
  }

}
