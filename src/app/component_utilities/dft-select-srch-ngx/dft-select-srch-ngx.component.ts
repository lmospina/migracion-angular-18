import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild, Input, SimpleChanges, Output, EventEmitter } from '@angular/core';
import { FormControl } from '@angular/forms';
//import { MatLegacySelect as MatSelect } from '@angular/material/legacy-select';
import { MatSelect } from '@angular/material/select';
import { ReplaySubject, Subject } from 'rxjs';
import { take, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { OrdenesCompraService } from '../../services/ordenescompra/ordenesCompra.service';

@Component({
    selector: 'app-dft-select-srch-ngx',
    templateUrl: './dft-select-srch-ngx.component.html',
    styleUrls: ['./dft-select-srch-ngx.component.scss']
})

export class DftSelectSrchNgxComponent implements OnInit, AfterViewInit, OnDestroy {

    /** list of banks */
    @Input() showSearch: boolean = true;
    @Input() data: any[];
    @Input() metodo: any = null;
    @Input() config: any;
    @Input() deshabilitar: any = null;
    @Input() multiple: boolean = false;
    @Input() disabled: boolean = false;





    @Input() placeholder: any = "Seleccionar";
    @Input() _width: any = "";
    @Input() _height: any = "";
    @Input() set value(value: any) {
        this.selectedItem = '';

        if (value) {
            this.selectedItem = value.descripcion || '';
            this.listCtrl.setValue(this.selectedItem, { emitEvent: false });
        } else {
            this.listCtrl.setValue(this.multiple ? [] : '', { emitEvent: false });
        }
    }

    @Input() activo: any = false;
    @Output() valueChange = new EventEmitter();
    private requestSequence = 0;
    selectedItem: any;
    objData: any;

    /** control for the selected bank */
    public listCtrl: FormControl = new FormControl();

    /** control for the MatSelect filter keyword */
    public listFilterCtrl: FormControl = new FormControl();

    /** list of banks filtered by search keyword */
    public filteredItems: ReplaySubject<any[]> = new ReplaySubject<any[]>(1);

    @ViewChild('singleSelect', { static: true }) singleSelect: MatSelect;

    /** Subject that emits when the component has been destroyed. */
    protected _onDestroy = new Subject<void>();


    constructor(
        private OrdenesCompraService: OrdenesCompraService,
    ) { }

    ngOnInit() {

        // set initial selection
        //this.listCtrl.setValue(this.data[10]);

        // load the initial bank list
        //this.filteredItems.next(this.data.slice());
        this.filteredItems.next(this.data);

        // Escucha los cambios en el campo de bisqueda


        this.listFilterCtrl.valueChanges
            .pipe(
                debounceTime(350),
                distinctUntilChanged(),
                takeUntil(this._onDestroy)
            )
            .subscribe(() => {
                this.filterItems();
            });

        //Evento que se ejecuta cuando cambia el valor del select
        // this.listCtrl.valueChanges
        //   .pipe(takeUntil(this._onDestroy))
        //   .subscribe(() => {
        //     console.log('epaaaa *******************')
        //     //this.filterItems();
        //     this.selectedItem = this.listCtrl.value;
        //     this.valueChange.emit(this.selectedItem);


        //   });

    }

    ngAfterViewInit() {
        //this.setInitialValue();
        // if(this.value)
        //     this.selectedItem = this.value;
    }

    ngOnDestroy() {
        this._onDestroy.next();
        this._onDestroy.complete();
    }

    //Se utiliza esta funcion para el caos en que data ya esta lista, entonces actualice la información
    async ngOnChanges(changes: SimpleChanges): Promise<void> {
        if (this.selectedItem && changes?.data?.currentValue?.length) {
            this.data = changes?.data?.currentValue;
            this.filteredItems.next(this.data);
        }
        // en caso de que la propidad 'data' cambie
        if (!this.metodo && (changes?.data?.currentValue?.length || changes?.data?.currentValue?.length === 0)) {
            this.data = changes?.data?.currentValue;
            this.filteredItems.next(this.data);
        }

        //pasa los el array de data a un objeto
        if (this.data) {
            let obj = {};
            this.data.forEach(itm => {
                obj[itm.descripcion] = itm;
            });
            this.objData = obj;
        }
    }

    /**
     * Sets the initial value after the filteredItems are loaded initially
     */
    protected setInitialValue() {
        this.filteredItems
            .pipe(take(1), takeUntil(this._onDestroy))
            .subscribe(() => {
                // setting the compareWith property to a comparison function
                // triggers initializing the selection according to the initial value of
                // the form control (i.e. _initializeSelection())
                // this needs to be done after the filteredItems are loaded initially
                // and after the mat-option elements are available
                //this.singleSelect.compareWith = (a: Bank, b: Bank) => a && b && a.id === b.id;
            });
    }


    async filterItems() {
        let search = (this.listFilterCtrl.value || '').trim();

        if (!this.data && !this.metodo) {
            return;
        }

        if (!this.metodo) {
            if (!search) {
                this.filteredItems.next(this.data || []);
                return;
            }

            const searchLower = search.toLowerCase();
            this.filteredItems.next(
                (this.data || []).filter(item =>
                    (item.descripcion || '').toLowerCase().indexOf(searchLower) > -1
                )
            );
            return;
        }

        if (search.length <= 2) {
            this.filteredItems.next(this.data || []);
            return;
        }

        const currentRequest = ++this.requestSequence;

        const result = await this.metodo.apply(this.config?.ctrl, [search]);

        if (currentRequest !== this.requestSequence) {
            return;
        }

        this.data = Array.isArray(result) ? result : [];

        const obj = {};
        this.data.forEach(itm => {
            obj[itm.descripcion] = itm;
        });

        this.objData = obj;
        this.filteredItems.next(this.data);
    }


    itemSeleccionado($event: any) {
        this.selectedItem = $event.value;
        this.listCtrl.setValue(this.selectedItem, { emitEvent: false });

        if (Array.isArray(this.selectedItem)) {
            const values = this.selectedItem.map(item => this.objData[item]);
            this.valueChange.emit(values);
        } else if (this.objData?.[$event.value]) {
            this.valueChange.emit(this.objData[$event.value]);
        }
    }
    //La solcion va a ser convertiala en un objeto


    //   public objectComparisonFunction = function( option, value ) : boolean {
    //     console.log('option **************************************', option);
    //     console.log('valu **************************************e', value);
    //     console.log('option === value', option === value);
    //     return option === value;
    //   }


}
