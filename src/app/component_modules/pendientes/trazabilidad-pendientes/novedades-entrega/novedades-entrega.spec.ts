import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { NovedadesEntrega } from './novedades-entrega.component';

describe('NovedadesEntrega', () => {
  let component: NovedadesEntrega;
  let fixture: ComponentFixture<NovedadesEntrega>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ NovedadesEntrega ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NovedadesEntrega);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
