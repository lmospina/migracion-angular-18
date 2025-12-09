import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-dft-button-toggle-group',
  templateUrl: './dft-button-toggle-group.component.html',
  styleUrls: ['./dft-button-toggle-group.component.scss']
})
export class DftButtonToggleGroupComponent implements OnInit {

    @Input() _width: string = '25%';
    @Output() valueChange = new EventEmitter<any>();
    @Input() data:Array<any> = [];
    private _value: any = null;
    @Input() 
    get value(): any {
        return this._value;
    }

    set value(val: any) {
        if (val !== this._value) {
            this._value = val; 
            this.valueChange.emit(this._value); 
        }
    }
    
    @Input() label = "Seleccionar";

    constructor() { }

    ngOnInit(): void {
    }

}
