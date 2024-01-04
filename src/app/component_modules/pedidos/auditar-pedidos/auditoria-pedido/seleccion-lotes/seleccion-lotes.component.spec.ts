import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeleccionLotesComponent } from './seleccion-lotes.component';

describe('SeleccionLotesComponent', () => {
  let component: SeleccionLotesComponent;
  let fixture: ComponentFixture<SeleccionLotesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SeleccionLotesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeleccionLotesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
