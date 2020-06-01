import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AuditarPedidosComponent } from './auditar-pedidos.component';

describe('AuditarPedidosComponent', () => {
  let component: AuditarPedidosComponent;
  let fixture: ComponentFixture<AuditarPedidosComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AuditarPedidosComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AuditarPedidosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
