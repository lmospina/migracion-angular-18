import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FormCorreoEnvio } from './form-correo-envio.component';

describe('FormCorreoEnvio', () => {
  let component: FormCorreoEnvio;
  let fixture: ComponentFixture<FormCorreoEnvio>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FormCorreoEnvio ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FormCorreoEnvio);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
