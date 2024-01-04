import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SepararPedidosComponent } from './separar-pedidos.component';

describe('SepararPedidosComponent', () => {
  let component: SepararPedidosComponent;
  let fixture: ComponentFixture<SepararPedidosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SepararPedidosComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SepararPedidosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
