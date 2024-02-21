import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FacturacionClinicasComponent } from './facturacion-clinicas.component';

describe('FacturacionClinicasComponent', () => {
  let component: FacturacionClinicasComponent;
  let fixture: ComponentFixture<FacturacionClinicasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FacturacionClinicasComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FacturacionClinicasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
