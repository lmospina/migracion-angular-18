import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { ListarPedidosClientesComponent } from './listar-pedidos-clientes.component';

describe('ListarPedidosClientesComponent', () => {
  let component: ListarPedidosClientesComponent;
  let fixture: ComponentFixture<ListarPedidosClientesComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ListarPedidosClientesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ListarPedidosClientesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
