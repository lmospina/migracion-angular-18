import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { ValidacionEgresosComponent } from './validacion-egresos.component';

describe('ValidacionEgresosComponent', () => {
  let component: ValidacionEgresosComponent;
  let fixture: ComponentFixture<ValidacionEgresosComponent>;

  beforeEach(waitForAsync(() => {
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
