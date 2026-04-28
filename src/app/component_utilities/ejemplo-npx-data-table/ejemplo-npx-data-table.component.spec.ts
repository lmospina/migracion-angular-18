import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { EjemploNpxDataTableComponent } from './ejemplo-npx-data-table.component';

describe('EjemploNpxDataTableComponent', () => {
  let component: EjemploNpxDataTableComponent;
  let fixture: ComponentFixture<EjemploNpxDataTableComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ EjemploNpxDataTableComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EjemploNpxDataTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
