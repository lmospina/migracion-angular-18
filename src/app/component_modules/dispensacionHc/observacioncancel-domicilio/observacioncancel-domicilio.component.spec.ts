import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ObservacioncancelDomicilioComponent } from './observacioncancel-domicilio.component';

describe('ObservacioncancelDomicilioComponent', () => {
  let component: ObservacioncancelDomicilioComponent;
  let fixture: ComponentFixture<ObservacioncancelDomicilioComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ObservacioncancelDomicilioComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ObservacioncancelDomicilioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
