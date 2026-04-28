import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { FormDetalleProducto } from './form-detalle-producto.component';

describe('FormDetalleProducto', () => {
  let component: FormDetalleProducto;
  let fixture: ComponentFixture<FormDetalleProducto>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ FormDetalleProducto ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FormDetalleProducto);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
