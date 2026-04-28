import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { PedidoBodega } from './pedido-bodega.component';

describe('PedidoBodega', () => {
  let component: PedidoBodega;
  let fixture: ComponentFixture<PedidoBodega>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ PedidoBodega ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PedidoBodega);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
