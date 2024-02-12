import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DispensarAutorizaDispensacionExternaComponent } from './dispensar-autoriza-dispensacion-externa.component';

describe('DispensarAutorizaDispensacionExternaComponent', () => {
  let component: DispensarAutorizaDispensacionExternaComponent;
  let fixture: ComponentFixture<DispensarAutorizaDispensacionExternaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DispensarAutorizaDispensacionExternaComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DispensarAutorizaDispensacionExternaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
