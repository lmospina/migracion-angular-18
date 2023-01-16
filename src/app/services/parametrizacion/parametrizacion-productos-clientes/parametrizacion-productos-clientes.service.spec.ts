import { ParametrizacionProductosClientesService } from './parametrizacion-productos-clientes.service';
import { TestBed } from '@angular/core/testing';

describe('ParametrizacionProductosClientesService', () => {
    let service: ParametrizacionProductosClientesService;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(ParametrizacionProductosClientesService);
      });
    
      it('should be created', () => {
        expect(service).toBeTruthy();
      });
});