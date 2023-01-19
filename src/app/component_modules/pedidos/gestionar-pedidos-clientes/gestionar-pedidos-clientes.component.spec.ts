import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GestionarPedidosClientesComponent } from './gestionar-pedidos-clientes.component';

describe('GestionarPedidosClientesComponent', () => {
  let component: GestionarPedidosClientesComponent;
  let fixture: ComponentFixture<GestionarPedidosClientesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GestionarPedidosClientesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GestionarPedidosClientesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
