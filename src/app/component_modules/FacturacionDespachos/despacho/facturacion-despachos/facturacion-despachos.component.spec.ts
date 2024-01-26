import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FacturacionDespachosComponent } from './facturacion-despachos.component';

describe('FacturacionDespachosComponent', () => {
  let component: FacturacionDespachosComponent;
  let fixture: ComponentFixture<FacturacionDespachosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FacturacionDespachosComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FacturacionDespachosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
