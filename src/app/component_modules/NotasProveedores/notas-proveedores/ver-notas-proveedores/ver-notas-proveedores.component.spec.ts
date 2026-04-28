import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { VerNotasProveedoresComponent } from './ver-notas-proveedores.component';

describe('VerNotasProveedoresComponent', () => {
  let component: VerNotasProveedoresComponent;
  let fixture: ComponentFixture<VerNotasProveedoresComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ VerNotasProveedoresComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(VerNotasProveedoresComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
