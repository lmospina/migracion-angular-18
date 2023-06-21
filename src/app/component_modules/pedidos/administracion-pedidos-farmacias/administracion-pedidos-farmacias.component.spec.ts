import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdministracionPedidosFarmaciasComponent } from './administracion-pedidos-farmacias.component';

describe('AdministracionPedidosFarmaciasComponent', () => {
  let component: AdministracionPedidosFarmaciasComponent;
  let fixture: ComponentFixture<AdministracionPedidosFarmaciasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdministracionPedidosFarmaciasComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdministracionPedidosFarmaciasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
