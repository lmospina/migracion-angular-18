import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { ListarPedidosTemporalesFarmaciasComponent } from './listar-pedidos-temporales-farmacias.component';

describe('ListarPedidosTemporalesFarmaciasComponent', () => {
  let component: ListarPedidosTemporalesFarmaciasComponent;
  let fixture: ComponentFixture<ListarPedidosTemporalesFarmaciasComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ListarPedidosTemporalesFarmaciasComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ListarPedidosTemporalesFarmaciasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
