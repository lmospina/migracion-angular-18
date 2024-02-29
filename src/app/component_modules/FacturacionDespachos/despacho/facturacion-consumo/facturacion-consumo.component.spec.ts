import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FacturacionConsumoComponent } from './facturacion-consumo.component';

describe('FacturacionConsumoComponent', () => {
  let component: FacturacionConsumoComponent;
  let fixture: ComponentFixture<FacturacionConsumoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FacturacionConsumoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FacturacionConsumoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
