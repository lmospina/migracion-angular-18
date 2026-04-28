import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { SeparacionPedidosComponent } from './separacion-pedidos.component';

describe('SeparacionPedidosComponent', () => {
  let component: SeparacionPedidosComponent;
  let fixture: ComponentFixture<SeparacionPedidosComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ SeparacionPedidosComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SeparacionPedidosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
