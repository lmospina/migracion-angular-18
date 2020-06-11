import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ListarActasService {

  constructor() { }

  proveedores = [
    { name:"LABORATORIOS BAXTER SA", id:"1" },
    { name:"DIMAS SA", id:"2" },
    { name:"LABORATORIOS MANUAS SA", id:"3" },
    { name:"TECNOQUIMICAS", id:"4" },
    { name:"ACTIVE MEDICINE", id:"5" },
    { name:"LABORATORIOS BAXTER SA", id:"6" },
    { name:"DIMAS SA", id:"7" },
    { name:"LABORATORIOS MANUAS SA", id:"8" },
    { name:"TECNOQUIMICAS", id:"9" },
    { name:"ZNA", id:"10" }
  ];

  obtenerProveedores(){
    return this.proveedores;
  }

}
