import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { FormProductos } from './form-productos.component';

describe('ListarProductosCPComponent', () => {
  let component: FormProductos;
  let fixture: ComponentFixture<FormProductos>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ FormProductos ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FormProductos);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
