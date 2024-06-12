import { Component, OnInit, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class DashboardComponent implements OnInit {

    abrirWhatsApp() {
        const numero = '3160184340'; // Aquí coloca el número de WhatsApp que deseas
        window.open(`whatsapp://send?phone=${numero}`, '_blank');
      }

  constructor() { }

  ngOnInit(): void {

  }

}
