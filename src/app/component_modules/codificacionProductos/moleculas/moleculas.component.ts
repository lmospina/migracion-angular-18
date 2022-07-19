import { Component, OnInit } from '@angular/core';
import { MenuService } from '../../../services/menu/menu.service';
import { CodificacionProductosService } from '../../../services/codificacionProductos/codificacion-productos.service';

@Component({
  selector: 'app-moleculas',
  templateUrl: './moleculas.component.html',
  styleUrls: ['./moleculas.component.scss']
})
export class MoleculasComponent implements OnInit {

  opened_:  boolean;
  listadoMoleculas : any = [];

  constructor(private MenuService:MenuService, private CodificacionProductosService:CodificacionProductosService) { }


  listarMoleculas(){
    this.listadoMoleculas = this.CodificacionProductosService.listarMoleculas();
  }

  ngOnInit(): void {
    this.MenuService.subscribeOpenedMenu();
    this.opened_ = this.MenuService.opened_;
    this.MenuService.subscribeOpenedMenu();
    this.opened_ = this.MenuService.opened_;
    this.MenuService.resizeTable(600);
  }

}
