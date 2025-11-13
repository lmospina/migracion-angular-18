import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';

@Component({
  selector: 'app-formulaExterna',
  templateUrl: './formulaExterna.component.html',
  styleUrls: ['./formulaExterna.component.scss']
})
export class FormulaExternaComponent implements OnInit {

  titulos = ['Dispensación Formula', 'Sincronizar Dispensación', 'Formulas Temporales']
  index: any = 0;
  tabs: any[] = [];

  constructor() { }

  ngOnInit(): void {
    this.tabs.push({ index: 0, title: 'Dispensación Formula', tabKey: 'step1' });
    this.tabs.push({ index: 1, title: 'Sincronizar Dispensación', tabKey: 'step2' });
    this.tabs.push({ index: 1, title: 'Formulas Temporales', tabKey: 'step3' });
  }

  tabChange(event) {
    const tab = this.tabs[event.index];
    this.index = event.index
  }

}
