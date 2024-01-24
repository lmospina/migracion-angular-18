import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-despacho',
  templateUrl: './despacho.component.html',
  styleUrls: ['./despacho.component.scss']
})
export class DespachoComponent implements OnInit {

    step: number = 0;

    constructor() { }

    ngOnInit(): void {
    }

}
