import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { EquiposIpComponent } from './equipos-ip.component';

describe('EquiposIpComponent', () => {
  let component: EquiposIpComponent;
  let fixture: ComponentFixture<EquiposIpComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ EquiposIpComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EquiposIpComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
