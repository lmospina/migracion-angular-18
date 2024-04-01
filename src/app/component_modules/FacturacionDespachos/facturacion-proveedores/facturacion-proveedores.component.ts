import { Component, OnInit } from '@angular/core';
import { FacturacionProveedoresService } from 'src/app/services/FacturacionDespachos/facturacion-proveedores/facturacion-proveedores.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';


@Component({
  selector: 'app-facturacion-proveedores',
  templateUrl: './facturacion-proveedores.component.html',
  styleUrls: ['./facturacion-proveedores.component.scss']
})
export class FacturacionProveedoresComponent implements OnInit {

  tiposBusqueda:any =[];
  waitDatos: number = 0;

  constructor(
    private service: FacturacionProveedoresService,
    private _snackBar: SnackBarService,

  ) { }


  async listarTiposTerceros()
  {
    let listar_tipos_terceros = await this.service.get('listarTiposTerceros', {}, 'facturacionDespachos');
    console.log("listar_tipos_terceros >>> ",listar_tipos_terceros );
    
    if (this._snackBar.valError(listar_tipos_terceros)) return;
    this.tiposBusqueda=listar_tipos_terceros.payload;

  }

  async ngOnInit(): Promise<void> {
    await this.listarTiposTerceros();
    this.waitDatos = 1;
  }

}
