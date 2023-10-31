import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TabChangeService {
  private tabChangedSubject = new BehaviorSubject<number>(0);

  tabChanged$ = this.tabChangedSubject.asObservable();

  changeTab(tabIndex: number) {
    this.tabChangedSubject.next(tabIndex);
  }
}
