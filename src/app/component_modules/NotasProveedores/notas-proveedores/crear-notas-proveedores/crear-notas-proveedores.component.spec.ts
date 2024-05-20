import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CrearNotasProveedoresComponent } from './crear-notas-proveedores.component';

describe('CrearNotasProveedoresComponent', () => {
  let component: CrearNotasProveedoresComponent;
  let fixture: ComponentFixture<CrearNotasProveedoresComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CrearNotasProveedoresComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CrearNotasProveedoresComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
