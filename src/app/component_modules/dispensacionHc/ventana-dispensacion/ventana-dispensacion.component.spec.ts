import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VentanaDispensacionComponent } from './ventana-dispensacion.component';

describe('VentanaDispensacionComponent', () => {
  let component: VentanaDispensacionComponent;
  let fixture: ComponentFixture<VentanaDispensacionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ VentanaDispensacionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VentanaDispensacionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
