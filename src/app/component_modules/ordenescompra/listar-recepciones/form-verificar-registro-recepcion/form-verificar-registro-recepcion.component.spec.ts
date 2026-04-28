import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { FormVerificarRegistroRecepcionComponent } from './form-verificar-registro-recepcion.component';

describe('FormVerificarRegistroRecepcionComponent', () => {
  let component: FormVerificarRegistroRecepcionComponent;
  let fixture: ComponentFixture<FormVerificarRegistroRecepcionComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ FormVerificarRegistroRecepcionComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FormVerificarRegistroRecepcionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
