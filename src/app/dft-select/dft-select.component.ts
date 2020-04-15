import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-dft-select',
  templateUrl: './dft-select.component.html',
  styleUrls: ['./dft-select.component.css']
})
export class DftSelectComponent implements OnInit {

  constructor() { }

  foods: any[] = [
    {value: 'steak-0', viewValue: 'Steak'},
    {value: 'pizza-1', viewValue: 'Pizza'},
    {value: 'tacos-2', viewValue: 'Tacos'}
  ];

  ngOnInit(): void {
  }

}
