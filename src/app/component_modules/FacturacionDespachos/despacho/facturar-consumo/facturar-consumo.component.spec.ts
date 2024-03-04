import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FacturarConsumoComponent } from './facturar-consumo.component';

describe('FacturarConsumoComponent', () => {
  let component: FacturarConsumoComponent;
  let fixture: ComponentFixture<FacturarConsumoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FacturarConsumoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FacturarConsumoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
