import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogPedidosFacturaComponent } from './dialog-pedidos-factura.component';

describe('DialogPedidosFacturaComponent', () => {
  let component: DialogPedidosFacturaComponent;
  let fixture: ComponentFixture<DialogPedidosFacturaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DialogPedidosFacturaComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DialogPedidosFacturaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
