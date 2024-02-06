import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';

@Component({
  selector: 'app-despacho',
  templateUrl: './despacho.component.html',
  styleUrls: ['./despacho.component.scss']
})
export class DespachoComponent implements OnInit {

    step: number = 0;

    constructor(private location: Location) { }

    ngOnInit(): void {
        const state:any = this.location.getState();
        if(state.step) this.step = state.step;
    }

}
