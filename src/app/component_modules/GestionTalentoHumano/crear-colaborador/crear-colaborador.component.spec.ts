import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { CrearColaboradorComponent } from './crear-colaborador.component';

describe('CrearColaboradorComponent', () => {
  let component: CrearColaboradorComponent;
  let fixture: ComponentFixture<CrearColaboradorComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ CrearColaboradorComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CrearColaboradorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
