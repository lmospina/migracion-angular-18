import {FlatTreeControl} from '@angular/cdk/tree';
import {NestedTreeControl} from '@angular/cdk/tree';
import {MatTreeFlatDataSource, MatTreeFlattener} from '@angular/material/tree';
import { Component, OnInit } from '@angular/core';
import  ComunicacionesService  from '../../services/comunicaciones.service';
//import { MatLegacySnackBar as MatSnackBar } from '@angular/material/legacy-snack-bar'; //Angular 14
import { MatSnackBar } from '@angular/material/snack-bar'; //Angular 15
import { Router } from '@angular/router'


/**
 * Food data with nested structure.
 * Each node has a name and an optional list of children.
 */
interface FoodNode {
  name: string;
  children?: FoodNode[];
  url:string;
  carpetaRaiz:string;
}
/*
const TREE_DATA: FoodNode[] = [
  {
    name: 'Fruit',
    children: [
      {name: 'Apple'},
      {name: 'Banana'},
      {name: 'Fruit loops'},
    ]
  }, {
    name: 'Vegetables',
    children: [
      {
        name: 'Green',
        children: [
          {name: 'Broccoli'},
          {name: 'Brussels sprouts'},
        ]
      }, {
        name: 'Orange',
        children: [
          {name: 'Pumpkins'},
          {name: 'Carrots'},
        ]
      },
    ]
  },
];*/

/** Flat node with expandable and level information */
interface ExampleFlatNode {
  expandable: boolean;
  name: string;
  level: number;
  url:string;
  carpetaRaiz:string;
}

/*name: "Home"
url: "Dashboard"
parent_id: "#"
modulo_id: 15
carpetaRaiz: "home"
esPadre: true*/

/**
 * @title Tree with flat nodes
 */

@Component({
  selector: 'app-side-bar-menu',
  templateUrl: './side-bar-menu.component.html',
  styleUrls: ['./side-bar-menu.component.scss']
})
export class SideBarMenuComponent {

  private _transformer = (node: FoodNode, level: number) => {
    return {
      expandable: !!node.children && node.children.length > 0,
      name: node.name,
      level: level,
      url:node.url,
      carpetaRaiz:node.carpetaRaiz
    };
  }

  menu = [];

  treeControl = new FlatTreeControl<ExampleFlatNode>(
      node => node.level, node => node.expandable);

  treeFlattener = new MatTreeFlattener(
      this._transformer, node => node.level, node => node.expandable, node => node.children);

  dataSource = new MatTreeFlatDataSource(this.treeControl, this.treeFlattener);

  constructor(private comunicacionesService: ComunicacionesService,
    private _snackBar: MatSnackBar,
    private router: Router) {
    this.dataSource.data = this.menu;
    //console.log("esto ocurre primero");
  }

  hasChild = (_: number, node: ExampleFlatNode) => node.expandable;

  ngOnInit(){
    // Se realiza una validacion sobre la seleccion de Empresa, CU y Bodega
    if (localStorage.getItem('data') != null) {
      this.comunicacionesService.menu.subscribe(menu => {
        //console.log("esto debe ocurrir luego de la consulta");
        //console.log(menu);
        this.menu = menu;
        this.dataSource.data = this.menu;
        console.log(this.menu)
        //console.log(this.menu);
      })
    }else{
      this._snackBar.open(" Seleccionar (empresa, Centro uitlidad y bodega) para continuar ", "Cerrar",{
        horizontalPosition: "center",
        verticalPosition: "top"
      })
    }


  }

}
