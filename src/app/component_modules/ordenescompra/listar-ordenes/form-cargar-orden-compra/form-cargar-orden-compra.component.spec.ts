import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { FormCargaOrdenCompra } from './form-cargar-orden-compra.component';

describe('FormCargaOrdenCompra', () => { 
  let component: FormCargaOrdenCompra;
  let fixture: ComponentFixture<FormCargaOrdenCompra>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ FormCargaOrdenCompra ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FormCargaOrdenCompra);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
