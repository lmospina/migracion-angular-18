import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeparacionPedidosFarmaciasComponent } from './separacion-pedidos-farmacias.component';

describe('SeparacionPedidosFarmaciasComponent', () => {
  let component: SeparacionPedidosFarmaciasComponent;
  let fixture: ComponentFixture<SeparacionPedidosFarmaciasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SeparacionPedidosFarmaciasComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeparacionPedidosFarmaciasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
