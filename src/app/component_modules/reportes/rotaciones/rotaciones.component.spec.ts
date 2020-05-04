import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RotacionesComponent } from './rotaciones.component';

describe('RotacionesComponent', () => {
  let component: RotacionesComponent;
  let fixture: ComponentFixture<RotacionesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RotacionesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RotacionesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
