import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuditarPedidosClientesComponent } from './auditar-pedidos-clientes.component';

describe('AuditarPedidosClientesComponent', () => {
  let component: AuditarPedidosClientesComponent;
  let fixture: ComponentFixture<AuditarPedidosClientesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AuditarPedidosClientesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AuditarPedidosClientesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
