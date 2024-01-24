import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-autorizaciones-productos',
  templateUrl: './autorizaciones-productos.component.html',
  styleUrls: ['./autorizaciones-productos.component.scss']
})
export class AutorizacionesProductosComponent implements OnInit {


    step: number = 0;

    constructor() { }

    ngOnInit(): void {
    }

}
