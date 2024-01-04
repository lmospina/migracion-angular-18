import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-entrada-salida-administrador',
  templateUrl: './entrada-salida-administrador.component.html',
  styleUrls: ['./entrada-salida-administrador.component.scss']
})
export class EntradaSalidaAdministradorComponent implements OnInit {

    titulos = ['Registro Entrada', 'Registro Salida']
    index: any = 0;
    tabs: any[] = [];

    constructor() { }

    ngOnInit(): void {
        this.tabs.push({ index: 0, title: 'Registro Entrada', tabKey: 'step1' });
        this.tabs.push({ index: 1, title: 'Registro Salida', tabKey: 'step2' });
    }

    tabChange(event) {
        const tab = this.tabs[event.index];
        this.index = event.index
    }

}
