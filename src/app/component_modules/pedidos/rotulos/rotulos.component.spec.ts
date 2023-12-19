import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RotulosComponent } from './rotulos.component';

describe('RotulosComponent', () => {
  let component: RotulosComponent;
  let fixture: ComponentFixture<RotulosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RotulosComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RotulosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
