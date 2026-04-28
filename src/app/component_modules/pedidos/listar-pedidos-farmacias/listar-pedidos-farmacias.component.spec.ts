import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { ListarPedidosFarmaciasComponent } from './listar-pedidos-farmacias.component';

describe('ListarPedidosFarmaciasComponent', () => {
  let component: ListarPedidosFarmaciasComponent;
  let fixture: ComponentFixture<ListarPedidosFarmaciasComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ListarPedidosFarmaciasComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ListarPedidosFarmaciasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
