import { Component, OnInit, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-sismed',
  templateUrl: './sismed.component.html',
  styleUrls: ['./sismed.component.css']
})
export class SismedComponent implements OnInit {

  data : any[] =  [
    {id: 1, name: 'ejemplo'},
    {id: 1, name: 'xcvcx'},
    {id: 1, name: 'gggggg'},
    {id: 1, name: 'ssdsf'},
    {id: 1, name: 'sdfsdfsdfdsf'}
  ] 

  constructor() { }

  cambiarInfo(){
    this.data =  [
      {id: 1, name: 'cambia info'},
      {id: 1, name: 'cambia info'},
      {id: 1, name: 'cambia info'},
      {id: 1, name: 'cambia info'},
      {id: 5, name: 'cambia info'},
      {id: 1, name: 'cambia info'},
      {id: 1, name: 'cambia info'},
      {id: 1, name: 'cambia info'},
      {id: 1, name: 'cambia info'},
      {id: 10, name: 'cambia info'},
      {id: 1, name: 'cambia info'},
      {id: 1, name: 'cambia info'},
      {id: 1, name: 'cambia info'},
      {id: 1, name: 'cambia info'},
      {id: 15, name: 'cambia info'},
      {id: 1, name: 'cambia info'},
      {id: 1, name: 'cambia info'},
      {id: 1, name: 'cambia info'},
      {id: 1, name: 'cambia info'},
      {id: 20, name: 'cambia info'},
      {id: 1, name: 'cambia info'},
      {id: 1, name: 'cambia info'},
      {id: 1, name: 'cambia info'},
      {id: 1, name: 'cambia info'},
      {id: 25, name: 'cambia info'},
      {id: 1, name: 'cambia info'},
      {id: 1, name: 'cambia info'},
      {id: 1, name: 'cambia info'},
      {id: 1, name: 'cambia info'},
      {id: 30, name: 'cambia info'}
    ] 
    console.log(this.data);
  }

  ngOnInit(): void {
    console.log("data desde padre ", this.data);
  }

}
