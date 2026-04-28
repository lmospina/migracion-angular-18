import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { SincronizarDispensacionExternaComponent } from './sincronizar-dispensacion.component';

describe('SincronizarDispensacionExternaComponent', () => {
  let component: SincronizarDispensacionExternaComponent;
  let fixture: ComponentFixture<SincronizarDispensacionExternaComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ SincronizarDispensacionExternaComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SincronizarDispensacionExternaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
