import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { FormulasTemporalesExternaComponent } from './formulas-temporales.component';

describe('FormulasTemporalesExternaComponent', () => {
  let component: FormulasTemporalesExternaComponent;
  let fixture: ComponentFixture<FormulasTemporalesExternaComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ FormulasTemporalesExternaComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FormulasTemporalesExternaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
