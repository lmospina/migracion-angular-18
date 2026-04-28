import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { FormulacionExternaComponent } from './formulacion-externa.component';

describe('FormulacionExternaComponent', () => {
  let component: FormulacionExternaComponent;
  let fixture: ComponentFixture<FormulacionExternaComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ FormulacionExternaComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FormulacionExternaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
