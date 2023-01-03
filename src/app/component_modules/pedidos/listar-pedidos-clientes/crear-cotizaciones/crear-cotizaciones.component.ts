import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from "@angular/router";
import {FormBuilder, FormGroup, Validators} from '@angular/forms';


@Component({
  selector: 'app-crear-cotizaciones',
  templateUrl: './crear-cotizaciones.component.html',
  styleUrls: ['./crear-cotizaciones.component.scss']
})
export class CrearCotizacionesComponent implements OnInit {

    tipoCotizacion: number;

    constructor(
        private route: ActivatedRoute,
    ) { }

    ngOnInit(): void {
        this.route.data.subscribe((data) => {
            this.tipoCotizacion = data.tipoPedido;
        });
    }



}
