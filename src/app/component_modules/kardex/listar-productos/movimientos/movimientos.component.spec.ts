import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { movimientos } from './movimientos.component';

describe('movimientos', () => {
  let component: movimientos;
  let fixture: ComponentFixture<movimientos>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ movimientos ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(movimientos);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
