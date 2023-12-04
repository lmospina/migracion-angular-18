import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeparacionPedidosClientesComponent } from './separacion-pedidos-clientes.component';

describe('SeparacionPedidosClientesComponent', () => {
  let component: SeparacionPedidosClientesComponent;
  let fixture: ComponentFixture<SeparacionPedidosClientesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SeparacionPedidosClientesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeparacionPedidosClientesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
