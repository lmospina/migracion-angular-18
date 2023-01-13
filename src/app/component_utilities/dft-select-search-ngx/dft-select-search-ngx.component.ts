import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild, Input, SimpleChanges, Output, EventEmitter } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatSelect } from '@angular/material/select';
import { ReplaySubject, Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { OrdenesCompraService } from '../../services/ordenescompra/ordenesCompra.service';
import { Bank, BANKS } from './demo-data';

@Component({
  selector: 'app-dft-select-search-ngx',
  templateUrl: './dft-select-search-ngx.component.html',
  styleUrls: ['./dft-select-search-ngx.component.scss']
})

export class DftSelectSearchNgxComponent implements OnInit, AfterViewInit, OnDestroy {

  /** list of banks */
  @Input() data: any[];
  @Input() metodo: any;
  @Input() placeholder: any = "Seleccionar";
  @Input() _width: any = "";
  @Input() value: any = null;
  @Input() activo: any = false;
  @Output() valueChange = new EventEmitter();
  selectedItem: any;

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

    console.log("DftSelectSearchNgxComponent ------------------------ ", this.data, this.data[10]);

    // set initial selection
    //this.listCtrl.setValue(this.data[10]);

    // load the initial bank list
    this.filteredItems.next(this.data.slice());

    // Escucha los cambios en el campo de bisqueda0
    this.listFilterCtrl.valueChanges
      .pipe(takeUntil(this._onDestroy))
      .subscribe(() => {
        console.log('Avancennnnnnnnnnn-1241');
        this.filterItems();
      });

    //Evento que se ejecuta cuando cambia el valor del select
    this.listCtrl.valueChanges
      .pipe(takeUntil(this._onDestroy))
      .subscribe(() => {
        console.log('Avancennnnnnnnnnn-123');
        this.filterItems();
        this.selectedItem = this.listCtrl.value;
        this.valueChange.emit(this.selectedItem);

        console.log("this.selectedItem ------------------------ ",this.selectedItem);

      });

  }

  ngAfterViewInit() {
    this.setInitialValue();
  }

  ngOnDestroy() {
    this._onDestroy.next();
    this._onDestroy.complete();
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
        this.singleSelect.compareWith = (a: Bank, b: Bank) => a && b && a.id === b.id;
      });
  }

  async filterItems() {
    let search = this.listFilterCtrl.value || '';
    let _this = this;

    console.log("filterItems -------------------------- ", this.listFilterCtrl.value, this.metodo);
    console.log("data -------------------------- ", this.data);

    if (!this.data) {
      return;
    }
    if (!this.metodo) {
      if (!search) {
        this.filteredItems.next(this.data.slice());
        return;
      }
      search = search.toLowerCase();
      this.filteredItems.next(
        this.data.filter(item => item.name.toLowerCase().indexOf(search) > -1)
      );
    } else {
      if (search.length < 3) {
        return
      }
      //Se realiza con Funcition ya que segun la Documentacion es mas segura - esto realiza la ejecucion del metodo que se utilice
      this.data = (this.metodo.get === "OrdenesCompraService.obtenerOrdenesCompras") ?
      (this.metodo.list) ?
      await (Function('_this', 'search', 'id', 'metodo','return _this.' + this.metodo.get + '(search, id)'))(_this, search, this.metodo.ordenId, this.metodo.get) :
      await (Function('_this', 'search', 'metodo','return _this.' + this.metodo.ordenId + '(search)'))(_this, search, this.metodo.ordenId) :
      await (Function('_this', 'search', 'metodo','return _this.' + this.metodo.get + '(search)'))(_this, search, this.metodo.get);

      this.data = (Function('_this', '_data', 'metodo','return _this.' + this.metodo.list + '(_data)'))(_this, this.data, this.metodo.list);
      this.filteredItems.next(this.data);

    }
  }

  // ngOnChanges(changes: SimpleChanges) {
  //   this.renderTable()
  // }


}
