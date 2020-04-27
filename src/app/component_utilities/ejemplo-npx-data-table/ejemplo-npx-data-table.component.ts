import { Component, OnInit } from '@angular/core';
//import { ColumnMode } from '../../../../node_modules/@swimlane/ngx-datatable/public-api';
import { ColumnMode } from '../../../../node_modules/@swimlane/ngx-datatable/bundles/swimlane-ngx-datatable.umd';

@Component({
  selector: 'app-ejemplo-npx-data-table',
  templateUrl: './ejemplo-npx-data-table.component.html',
  styleUrls: ['./ejemplo-npx-data-table.component.scss']
})
export class EjemploNpxDataTableComponent implements OnInit {

  constructor() { }

  ngOnInit(): void {
  }

  rows = [
    { name: 'Austin', gender: 'Male', company: 'Swimlane' },
    { name: 'Dany', gender: 'Male', company: 'KFC' },
    { name: 'Molly', gender: 'Female', company: 'Burger King' },
    { name: 'Austin', gender: 'Male', company: 'Swimlane' },
    { name: 'Dany', gender: 'Male', company: 'KFC' },
    { name: 'Austin', gender: 'Male', company: 'Swimlane' },
    { name: 'Dany', gender: 'Male', company: 'KFC' },
    { name: 'Austin', gender: 'Male', company: 'Swimlane' },
    { name: 'Dany', gender: 'Male', company: 'KFC' },
    { name: 'Austin', gender: 'Male', company: 'Swimlane' },
    { name: 'Dany', gender: 'Male', company: 'KFC' },
    { name: 'Austin', gender: 'Male', company: 'Swimlane' },
    { name: 'Dany', gender: 'Male', company: 'KFC' },
    { name: 'Austin', gender: 'Male', company: 'Swimlane' },
    { name: 'Dany', gender: 'Male', company: 'KFC' },
    { name: 'Austin', gender: 'Male', company: 'Swimlane' },
    { name: 'Dany', gender: 'Male', company: 'KFC' },
    { name: 'Austin', gender: 'Male', company: 'Swimlane' },
    { name: 'Dany', gender: 'Male', company: 'KFC' },
    { name: 'Austin', gender: 'Male', company: 'Swimlane' },
    { name: 'Dany', gender: 'Male', company: 'KFC' },
    { name: 'Austin', gender: 'Male', company: 'Swimlane' },
    { name: 'Dany', gender: 'Male', company: 'KFC' },
    { name: 'Austin', gender: 'Male', company: 'Swimlane' },
    { name: 'Dany', gender: 'Male', company: 'KFC' },
    { name: 'Austin', gender: 'Male', company: 'Swimlane' },
    { name: 'Dany', gender: 'Male', company: 'KFC' },
    { name: 'Austin', gender: 'Male', company: 'Swimlane' },
    { name: 'Dany', gender: 'Male', company: 'KFC' },
    { name: 'Austin', gender: 'Male', company: 'Swimlane' },
    { name: 'Dany', gender: 'Male', company: 'KFC' }

  ];
  columns = [{ prop: 'name' }, { name: 'Gender' }, { name: 'Company' }];


  administrarColumnas = {
    width_tabla : "100%",
    display_menu : "none"
  }
  
  width = 0;



  columns = [{ name: 'Name' }, { name: 'Gender' }, { name: 'Company' }];

  allColumns = [{ name: 'Name' }, { name: 'Gender' }, { name: 'Company' }];

  ColumnMode = ColumnMode;

  test = "";

  toggle(col) {
    const isChecked = this.isChecked(col);

    if (isChecked) {
      this.columns = this.columns.filter(c => {
        return c.name !== col.name;
      });
    } else {
      this.columns = [...this.columns, col];
    }
  }

  isChecked(col) {
    return (
      this.columns.find(c => {
        return c.name === col.name;
      }) !== undefined
    );
  }

  administrarVisibilidad(){
    console.log("mostrar u ocultar");
    console.log("el width es: ",this.test)
    this.administrarColumnas.width_tabla = (this.administrarColumnas.width_tabla == "100%")?"calc(100% - 150px)":"100%";
    this.administrarColumnas.display_menu = (this.administrarColumnas.display_menu == "none")?"block":"none";
    console.log(this.administrarColumnas.width_tabla);
    setTimeout(()=>window.dispatchEvent(new Event('resize')),100);
  }

  
}
