import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { FormCrearOrdenCompraComponent } from './form-crear-orden-compra.component';

describe('FormCrearOrdenCompraComponent', () => {
  let component: FormCrearOrdenCompraComponent;
  let fixture: ComponentFixture<FormCrearOrdenCompraComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ FormCrearOrdenCompraComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FormCrearOrdenCompraComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
