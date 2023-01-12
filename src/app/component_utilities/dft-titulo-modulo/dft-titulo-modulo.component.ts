import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'app-dft-titulo-modulo',
  templateUrl: './dft-titulo-modulo.component.html',
  styleUrls: ['./dft-titulo-modulo.component.scss']
})
export class DftTituloModuloComponent implements OnInit {

  constructor() { }

  @Input() titulo : string;
  @Input() centered : boolean = false;

  ngOnInit(): void {

  }

}
