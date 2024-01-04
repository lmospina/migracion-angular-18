import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IndicadorPedidosComponent } from './indicador-pedidos.component';

describe('IndicadorPedidosComponent', () => {
  let component: IndicadorPedidosComponent;
  let fixture: ComponentFixture<IndicadorPedidosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IndicadorPedidosComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IndicadorPedidosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
