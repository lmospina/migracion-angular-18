import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AsignarPedidosFarmaciasComponent } from './asignar-pedidos-farmacias.component';

describe('AsignarPedidosFarmaciasComponent', () => {
  let component: AsignarPedidosFarmaciasComponent;
  let fixture: ComponentFixture<AsignarPedidosFarmaciasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AsignarPedidosFarmaciasComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AsignarPedidosFarmaciasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
