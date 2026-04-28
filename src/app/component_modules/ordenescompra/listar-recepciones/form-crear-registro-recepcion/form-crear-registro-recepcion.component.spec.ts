import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { FormCrearRegistroRecepcionComponent } from './form-crear-registro-recepcion.component';

describe('FormCrearRegistroRecepcionComponent', () => {
  let component: FormCrearRegistroRecepcionComponent;
  let fixture: ComponentFixture<FormCrearRegistroRecepcionComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ FormCrearRegistroRecepcionComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FormCrearRegistroRecepcionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
