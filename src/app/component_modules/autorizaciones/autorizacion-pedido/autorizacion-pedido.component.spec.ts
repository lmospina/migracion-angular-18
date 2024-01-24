import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AutorizacionPedidoComponent } from './autorizacion-pedido.component';

describe('AutorizacionPedidoComponent', () => {
  let component: AutorizacionPedidoComponent;
  let fixture: ComponentFixture<AutorizacionPedidoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AutorizacionPedidoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AutorizacionPedidoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
