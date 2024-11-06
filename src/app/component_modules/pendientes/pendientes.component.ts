import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';

@Component({
  selector: 'app-pendientes',
  templateUrl: './pendientes.component.html',
  styleUrls: ['./pendientes.component.scss']
})
export class PendientesComponent implements OnInit {

  titulos = ['Trazabilidad', 'General']
  index: any = 0;
  tabs: any[] = [];

  constructor() { }

  ngOnInit(): void {
    this.tabs.push({ index: 0, title: 'Trazabilidad', tabKey: 'step1' });
    this.tabs.push({ index: 1, title: 'General', tabKey: 'step2' });
  }

  tabChange(event) {
    const tab = this.tabs[event.index];
    this.index = event.index
  }

}
