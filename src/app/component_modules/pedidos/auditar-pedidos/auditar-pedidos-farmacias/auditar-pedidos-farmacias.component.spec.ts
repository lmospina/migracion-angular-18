import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuditarPedidosFarmaciasComponent } from './auditar-pedidos-farmacias.component';

describe('AuditarPedidosFarmaciasComponent', () => {
  let component: AuditarPedidosFarmaciasComponent;
  let fixture: ComponentFixture<AuditarPedidosFarmaciasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AuditarPedidosFarmaciasComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AuditarPedidosFarmaciasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
