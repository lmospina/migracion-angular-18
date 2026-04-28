import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { BalanceCalificacionesComponent } from './balance-calificaciones.component';

describe('BalanceCalificacionesComponent', () => {
  let component: BalanceCalificacionesComponent;
  let fixture: ComponentFixture<BalanceCalificacionesComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ BalanceCalificacionesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BalanceCalificacionesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
