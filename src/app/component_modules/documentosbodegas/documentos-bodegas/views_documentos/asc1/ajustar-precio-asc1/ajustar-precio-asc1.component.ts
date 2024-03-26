import { Component, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { ASC1Component } from '../asc1.component';
import Tabla from 'src/app/helpers_g/tabla';
import { StepService } from 'src/app/services/step-service.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { NgDialogAnimationService } from 'src/app/services/dialog.service';
import { ModificarEntregadoABCASCComponent } from '../../modificar-entregado-abc-asc/modificar-entregado-abc-asc.component';

@Component({
  selector: 'app-ajustar-precio-asc1',
  templateUrl: './ajustar-precio-asc1.component.html',
  styleUrls: ['./ajustar-precio-asc1.component.scss']
})
export class AjustarPrecioAsc1Component implements OnInit {

  listarAgrupar:any = [];
  subscription: Subscription;
  ASC1Component: ASC1Component;

  colums: any = { ...this.tabla.columnas };
  config  = {ctrl: this};

  constructor(
    public tabla: Tabla,
    private stepService: StepService,
    public _dialog: NgDialogAnimationService,
    private _snackBar: SnackBarService,
  ) { }

  async modal_modificar_producto(row)
  {
    var obj = this.__onModificarAgrupacion(row);
    obj['tipo_documento']= 'ASC';
    
    const dialogRef = this._dialog.open(ModificarEntregadoABCASCComponent, {
      data: obj,
      maxWidth: 'none !important',
      // maxHeight: '70vh',
      width: '65%',
      disableClose: true,
      animation: { to: 'left' }
    });

    dialogRef.afterClosed().subscribe(async result => {
      
      this.ASC1Component.listarAgrupar();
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
      producto['costoMax'] = (producto.costo + 0.01);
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
      this.listarAgrupar= data.listarAgrupar;
      this.inicializarTabla();
    });
  }

  inicializarTabla() {
    let columns: any = [
      { name: 'Codigo', prop: 'codigo_producto', width: 250 },
      { name: 'Producto', prop: 'descripcion', width: 250 },
      { name: 'Costo', prop: 'costo', width: 250 },
      { name: 'Ultima Compra', prop: 'costo_ultima_compra', width: 250 },
      { name: 'Stock', prop: 'existencia', width: 250 },
      { name: 'Modificar', prop: '', width: 250 },

    ];
    this.colums.cols = columns;
    this.tabla.resizeTable(1500);
  }

}
