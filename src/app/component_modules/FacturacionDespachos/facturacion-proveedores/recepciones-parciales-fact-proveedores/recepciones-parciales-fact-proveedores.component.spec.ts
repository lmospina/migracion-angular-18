import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RecepcionesParcialesFactProveedoresComponent } from './recepciones-parciales-fact-proveedores.component';

describe('RecepcionesParcialesFactProveedoresComponent', () => {
  let component: RecepcionesParcialesFactProveedoresComponent;
  let fixture: ComponentFixture<RecepcionesParcialesFactProveedoresComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RecepcionesParcialesFactProveedoresComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RecepcionesParcialesFactProveedoresComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
