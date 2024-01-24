import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AutorizacionesPedidosGeneralComponent } from './autorizaciones-pedidos-general.component';

describe('AutorizacionesPedidosGeneralComponent', () => {
  let component: AutorizacionesPedidosGeneralComponent;
  let fixture: ComponentFixture<AutorizacionesPedidosGeneralComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AutorizacionesPedidosGeneralComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AutorizacionesPedidosGeneralComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
