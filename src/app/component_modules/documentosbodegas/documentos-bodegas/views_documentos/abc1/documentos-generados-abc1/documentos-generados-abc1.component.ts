import { Component, OnInit, Input } from '@angular/core';
import { Subscription } from 'rxjs';
import Tabla from 'src/app/helpers_g/tabla';
import { Abc1Service } from 'src/app/services/bodegas/ABC1/abc1.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { StepService } from 'src/app/services/step-service.service';

@Component({
  selector: 'app-documentos-generados-abc1',
  templateUrl: './documentos-generados-abc1.component.html',
  styleUrls: ['./documentos-generados-abc1.component.scss']
})
export class DocumentosGeneradosAbc1Component implements OnInit {
  
  @Input() documentosAjustes: any = [];;

  fechaInicial: string = '';
  fechaFinal: string = '';

  listarDocumentosProductos:any = [];
  subscription: Subscription;

  colums: any = { ...this.tabla.columnas };
  config  = {ctrl: this};

  constructor(
    public tabla: Tabla,
    private  service: Abc1Service,
    private _snackBar: SnackBarService,
    private stepService: StepService,
  ) { }


  async generarReporteFactura(row)
  {
    var obj = {
      reimprimir: true,
      // url: row.url_documento,
      titulo: 'AJUSTE BAJA COSTO',
      ...row,
      empresa_nombre: this.service.emp.empresa_nombre,
      usuario_nombre: this.service.emp.nombreUsuario
    }
    
    this.service.comunicacionesService.showLoader();
    let pdf = await this.service.get('generarReporteFactura', obj);
    this.service.comunicacionesService.hideLoader();
    if (this._snackBar.valError(pdf)) return;
    var response_html = pdf.payload.namePdf.replace('.pdf', '.html')
    let namePdf = '../../../../assets/documents_generated/generals/' + response_html
    window.open(namePdf, '_blank')
  }

  ngOnInit(): void {
    console.log("this.documentosAjustes >> ", this.documentosAjustes);
    
    // this.listarDocumentosProductos = this.documentosAjustes.listarAgrupar;
    this.inicializarTabla();

    this.subscription = this.stepService.documentosAjustes$.subscribe(data => {
      console.log("veamos el bendito data >>>> ", data);
      this.listarDocumentosProductos = data.documentosAjustes;
      this.inicializarTabla();
      // this.data = data;
    });
  }

  inicializarTabla() {
    let columns: any = [
      { name: 'Fecha', prop: 'fecha', width: 150 },
      { name: 'Codigo Producto', prop: 'producto_id', width: 150 },
      { name: 'Descripción', prop: 'descripcion', width: 450 },
      { name: 'Costo Anterior', prop: 'costo_anterior', width: 150 },
      { name: 'Costo Asignado', prop: 'costo_asignado', width: 150 },
      { name: 'Existencia', prop: 'producto_cantidad', width: 150 },
      { name: 'Diferencia', prop: 'total_diferencia', width: 150 },
      { name: 'Justificación', prop: 'justificacion', width: 200 },
      { name: 'Aprobación', prop: 'aprobacion', width: 150 },
      { name: 'Imprimir', prop: 'url_documento', width: 150 },
    ];
    this.colums.cols = columns;
  }


}
