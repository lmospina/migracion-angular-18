import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { ParametrizacionProductosClientesComponent } from './parametrizacion-productos-clientes.component';

describe('ParametrizacionProductosClientesComponent', () => {
  let component: ParametrizacionProductosClientesComponent;
  let fixture: ComponentFixture<ParametrizacionProductosClientesComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ParametrizacionProductosClientesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ParametrizacionProductosClientesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});




