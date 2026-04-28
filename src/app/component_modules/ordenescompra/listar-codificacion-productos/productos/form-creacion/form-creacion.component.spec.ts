import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { FormCreacion } from './form-creacion.component';

describe('ListarProductosCPComponent', () => {
  let component: FormCreacion;
  let fixture: ComponentFixture<FormCreacion>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ FormCreacion ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FormCreacion);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
