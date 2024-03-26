import { Component, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import Tabla from 'src/app/helpers_g/tabla';
import { NgDialogAnimationService } from 'src/app/services/dialog.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { StepService } from 'src/app/services/step-service.service';
import { ModificarEntregadoABCASCComponent } from '../../modificar-entregado-abc-asc/modificar-entregado-abc-asc.component';
import { ABC1Component } from '../abc1.component';

@Component({
  selector: 'app-ajustar-precio-abc1',
  templateUrl: './ajustar-precio-abc1.component.html',
  styleUrls: ['./ajustar-precio-abc1.component.scss']
})
export class AjustarPrecioAbc1Component implements OnInit {
  
 

  listarAgrupar:any = [];
  subscription: Subscription;
  ABC1Component: ABC1Component;
   
  colums: any = { ...this.tabla.columnas };
  config  = {ctrl: this};
  constructor(
    public tabla: Tabla,
    private stepService: StepService,
    public _dialog: NgDialogAnimationService,
    private _snackBar: SnackBarService,

  ) { }

  async modal_modificar_producto(row){

    if (row.costo==0) {
      this._snackBar.open("No puede bajar el costo a un producto con costo igual a 0", 'w');
      return;
    }
    
    var obj = this.__onModificarAgrupacion(row);
    obj['tipo_documento']= 'ABC';
    
    
    const dialogRef = this._dialog.open(ModificarEntregadoABCASCComponent, {
      data: obj,
      maxWidth: 'none !important',
      // maxHeight: '70vh',
      width: '65%',
      disableClose: true,
      animation: { to: 'left' }
    });

    dialogRef.afterClosed().subscribe(async result => {
      console.log("necsito que pase por aqui!!!!!!!!!!!!!!");
      
      this.ABC1Component.listarAgrupar("");
  })
    
  }

  __onModificarAgrupacion(row) {

    var producto = {
      cod: '',
      costo: 0,
      descripcion: '',
      existencia: 0.00,
      totalDiferencia: 0.00,
      newPrice: 0,
      diferencia: 0.00
    }

     producto.cod = row.codigo_producto;

     if (row.costo != undefined ) {
      producto.costo = parseFloat(row.costo);
      producto['costoMax'] = (producto.costo - 0.01);
      producto.newPrice = producto['costoMax'];
      producto.diferencia = parseFloat ((producto.newPrice - producto.costo).toFixed(2));
     }else{
       producto.newPrice = parseFloat('0.00');
       producto.diferencia = parseFloat('0.00');
     }

     producto.descripcion= (row.descripcion != undefined)? row.descripcion :'';
     producto.existencia= (row.existencia != undefined)? row.existencia :0.00;

     if (producto.existencia != 0.00  && producto.diferencia != 0.00) {
       producto.totalDiferencia = producto.existencia*producto.diferencia;
     } else {
      producto.totalDiferencia  = producto.diferencia;
     }
     
     return producto;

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
    this.tabla.resizeTable(1700);
  }

}
