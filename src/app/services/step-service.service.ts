import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class StepService {
    private _data: any = { step: 0 };
    private dataSubject = new BehaviorSubject<any>(this._data);

    get data$() {
      return this.dataSubject.asObservable();
    }

    set data(value: any) {
      this._data = value;
      this.dataSubject.next(this._data);
    }
}
