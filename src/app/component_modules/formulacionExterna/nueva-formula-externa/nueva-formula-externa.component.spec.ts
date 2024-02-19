import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NuevaFormulaExternaComponent } from './nueva-formula-externa.component';

describe('NuevaFormulaExternaComponent', () => {
  let component: NuevaFormulaExternaComponent;
  let fixture: ComponentFixture<NuevaFormulaExternaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NuevaFormulaExternaComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NuevaFormulaExternaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
