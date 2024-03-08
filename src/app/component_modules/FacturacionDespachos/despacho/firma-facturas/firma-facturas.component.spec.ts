import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FirmaFacturasComponent } from './firma-facturas.component';

describe('FirmaFacturasComponent', () => {
  let component: FirmaFacturasComponent;
  let fixture: ComponentFixture<FirmaFacturasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FirmaFacturasComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FirmaFacturasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
