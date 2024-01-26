import { Component, OnInit } from '@angular/core';
import { Router } from "@angular/router";

@Component({
  selector: 'app-facturar-despachos',
  templateUrl: './facturar-despachos.component.html',
  styleUrls: ['./facturar-despachos.component.scss']
})
export class FacturarDespachosComponent implements OnInit {

  constructor(
    private router: Router,
  ) { }

  ngOnInit(): void {
  }

}
