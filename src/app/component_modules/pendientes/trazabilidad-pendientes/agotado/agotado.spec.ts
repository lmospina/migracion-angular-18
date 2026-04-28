import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { Agotado } from './agotado.component';
//import { Compras } from './agotado.component';

describe('Agotado', () => {
  let component: Agotado;
  let fixture: ComponentFixture<Agotado>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ Agotado ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(Agotado);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
