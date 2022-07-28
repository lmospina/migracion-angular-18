import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FormActaTecnicaRecepcionProductosComponent } from './form-acta-tecnica-recepcion-productos.component';

describe('FormActaTecnicaRecepcionProductosComponent', () => {
  let component: FormActaTecnicaRecepcionProductosComponent;
  let fixture: ComponentFixture<FormActaTecnicaRecepcionProductosComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FormActaTecnicaRecepcionProductosComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FormActaTecnicaRecepcionProductosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
