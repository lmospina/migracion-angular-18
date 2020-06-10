import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild, Input, SimpleChanges } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatSelect } from '@angular/material/select';
import { ReplaySubject, Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-dft-select-search-ngx',
  templateUrl: './dft-select-search-ngx.component.html',
  styleUrls: ['./dft-select-search-ngx.component.scss']
})

export class DftSelectSearchNgxComponent implements OnInit {


  /** list of banks */
  @Input() proveedores: any[] = [];

  /** control for the selected bank */
  public bankCtrl: FormControl = new FormControl();

  /** control for the MatSelect filter keyword */
  public bankFilterCtrl: FormControl = new FormControl();

  /** list of banks filtered by search keyword */
  public filteredBanks: ReplaySubject<any[]> = new ReplaySubject<any[]>(1);

  @ViewChild('singleSelect', { static: true }) singleSelect: MatSelect;

  /** Subject that emits when the component has been destroyed. */
  protected _onDestroy = new Subject<void>();


  constructor() { }

  ngOnInit() {
    console.log("proveedores desde ngOnInit ", this.proveedores);
    // set initial selection
    this.bankCtrl.setValue(this.proveedores[10]);

    // load the initial bank list
    this.filteredBanks.next(this.proveedores.slice());

    // listen for search field value changes
    this.bankFilterCtrl.valueChanges
      .pipe(takeUntil(this._onDestroy))
      .subscribe(() => {
        this.filterBanks();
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
   * Sets the initial value after the filteredBanks are loaded initially
   */
  protected setInitialValue() {
    console.log("proveedores desde inicial value ", this.proveedores);
    this.filteredBanks
      .pipe(take(1), takeUntil(this._onDestroy))
      .subscribe(() => {
        // setting the compareWith property to a comparison function
        // triggers initializing the selection according to the initial value of
        // the form control (i.e. _initializeSelection())
        // this needs to be done after the filteredBanks are loaded initially
        // and after the mat-option elements are available
        this.singleSelect.compareWith = (a: any, b: any) => a && b && a.id === b.id;
      });
  }

  protected filterBanks() {
    console.log("proveedores desde filterBanks ", this.proveedores);
    if (!this.proveedores) {
      return;
    }
    // get the search keyword
    let search = this.bankFilterCtrl.value;
    if (!search) {
      this.filteredBanks.next(this.proveedores.slice());
      return;
    } else {
      search = search.toLowerCase();
    }
    // filter the banks
    this.filteredBanks.next(
      this.proveedores.filter(bank => bank.name.toLowerCase().indexOf(search) > -1)
    );
  }

  ngOnChanges(changes: SimpleChanges) {
    console.log("proveedores desde onchanges ", this.proveedores);
    // set initial selection
    this.bankCtrl.setValue(this.proveedores[10]);

    // load the initial bank list
    this.filteredBanks.next(this.proveedores.slice());

    // listen for search field value changes
    this.bankFilterCtrl.valueChanges
      .pipe(takeUntil(this._onDestroy))
      .subscribe(() => {
        this.filterBanks();
      });
  }


}
