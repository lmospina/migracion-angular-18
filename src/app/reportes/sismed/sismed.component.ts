import { Component, OnInit, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-sismed',
  templateUrl: './sismed.component.html',
  styleUrls: ['./sismed.component.css']
})
export class SismedComponent implements OnInit {

  data : any[] =  [
    {nombre: 1, telefono: 'ejemplo'},
    {nombre: 1, telefono: 'ejemplo'}
  ] 

  constructor() { }

  cambiarInfo(){
    this.data =  [
      {nombre: 1, telefono: 'ejdfgdfgdfgemplo'},
      {nombre: 1, telefono: 'ejempdgdffgdfgdfglo'},
      {nombre: 1, telefono: 'ejempdfgdfgdfgdfgdflo'},
      {nombre: 1, telefono: 'ejemdfgdfgdfgplo'}
    ] 
    console.log(this.data);
  }

  ngOnInit(): void {
    console.log("data desde padre ", this.data);
  }

}
