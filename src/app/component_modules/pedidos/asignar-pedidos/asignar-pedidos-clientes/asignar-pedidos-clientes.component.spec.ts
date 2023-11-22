import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AsignarPedidosClientesComponent } from './asignar-pedidos-clientes.component';

describe('AsignarPedidosClientesComponent', () => {
  let component: AsignarPedidosClientesComponent;
  let fixture: ComponentFixture<AsignarPedidosClientesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AsignarPedidosClientesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AsignarPedidosClientesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
