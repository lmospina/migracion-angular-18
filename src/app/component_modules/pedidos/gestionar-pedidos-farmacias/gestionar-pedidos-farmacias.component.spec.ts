import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GestionarPedidosFarmaciasComponent } from './gestionar-pedidos-farmacias.component';

describe('GestionarPedidosFarmaciasComponent', () => {
  let component: GestionarPedidosFarmaciasComponent;
  let fixture: ComponentFixture<GestionarPedidosFarmaciasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GestionarPedidosFarmaciasComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GestionarPedidosFarmaciasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
