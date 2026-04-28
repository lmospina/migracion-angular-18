import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { OperariosBodegaComponent } from './operarios-bodega.component';

describe('OperariosBodegaComponent', () => {
  let component: OperariosBodegaComponent;
  let fixture: ComponentFixture<OperariosBodegaComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ OperariosBodegaComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(OperariosBodegaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
