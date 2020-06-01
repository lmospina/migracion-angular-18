import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ValidacionEgresosComponent } from './validacion-egresos.component';

describe('ValidacionEgresosComponent', () => {
  let component: ValidacionEgresosComponent;
  let fixture: ComponentFixture<ValidacionEgresosComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ValidacionEgresosComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ValidacionEgresosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
