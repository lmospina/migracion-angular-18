import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { NotasProveedoresComponent } from './notas-proveedores.component';

describe('NotasProveedoresComponent', () => {
  let component: NotasProveedoresComponent;
  let fixture: ComponentFixture<NotasProveedoresComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ NotasProveedoresComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NotasProveedoresComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
