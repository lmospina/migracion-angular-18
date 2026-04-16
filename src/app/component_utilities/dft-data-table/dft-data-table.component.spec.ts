import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { DftDataTableComponent } from './dft-data-table.component';

describe('DftDataTableComponent', () => {
  let component: DftDataTableComponent;
  let fixture: ComponentFixture<DftDataTableComponent>;

  // 3. Usamos waitForAsync en lugar del antiguo async
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      // Si tu componente ya es Standalone, usa 'imports'. Si no, déjalo en 'declarations'.
      declarations: [ DftDataTableComponent ],
      imports: [
        NoopAnimationsModule,
        MatPaginatorModule,
        MatSortModule,
        MatTableModule,
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DftDataTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should compile', () => {
    expect(component).toBeTruthy();
  });
});
