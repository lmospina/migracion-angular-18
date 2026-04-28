import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { RutaNoAutorizadaDialog } from './ruta-no-autorizada-dialog.component';

describe('RutaNoAutorizadaDialog', () => {
  let component: RutaNoAutorizadaDialog;
  let fixture: ComponentFixture<RutaNoAutorizadaDialog>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RutaNoAutorizadaDialog ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RutaNoAutorizadaDialog);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
