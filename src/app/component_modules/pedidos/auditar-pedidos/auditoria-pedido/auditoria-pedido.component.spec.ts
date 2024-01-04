import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuditoriaPedidoComponent } from './auditoria-pedido.component';

describe('AuditoriaPedidoComponent', () => {
  let component: AuditoriaPedidoComponent;
  let fixture: ComponentFixture<AuditoriaPedidoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AuditoriaPedidoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AuditoriaPedidoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
