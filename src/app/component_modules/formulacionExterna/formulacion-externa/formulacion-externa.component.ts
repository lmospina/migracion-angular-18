import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-formulacion-externa',
  templateUrl: './formulacion-externa.component.html',
  styleUrls: ['./formulacion-externa.component.scss']
})
export class FormulacionExternaComponent implements OnInit {


  fechaInicial: string = '';
  fechaFinal: string = '';
  tiposBusqueda: any = [];


  constructor() { }

  /**
  * asigna valor a las valirables
  * @param model nombre de la variable
  * @param event valor que se quiere asignar
  */
  asignar(model: string, event: any) {
    console.log(`asignar: \n model: ${model} \n event: ${event} `);
    this[model] = event;
  }

  ngOnInit(): void {
  }

}
