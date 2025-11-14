import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { StepService } from '../../../services/step-service.service';

@Component({
  selector: 'app-despacho',
  templateUrl: './despacho.component.html',
  styleUrls: ['./despacho.component.scss']
})
export class DespachoComponent implements OnInit {

    step: number = 4;

    constructor(private location: Location, private stepService: StepService) { }

    ngOnInit(): void {
        const state:any = this.location.getState();
        console.log('state :::::::::::::::::::::::::::::::',this.location.getState());
        if(state.step) this.step = state.step;
         // Observar los cambios en el servicio y actualizar 'step' en consecuencia
        this.stepService.data$.subscribe(data => {
            console.log('data ::::::::::', data);
            if (data.step) {
                this.step = data.step;
            }
        });
    }



}
