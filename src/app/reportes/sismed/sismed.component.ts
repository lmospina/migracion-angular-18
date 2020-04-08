import { Component, OnInit, SimpleChanges } from '@angular/core';
import { SismedService } from '../../services/reportes/sismed.service';

@Component({
  selector: 'app-sismed',
  templateUrl: './sismed.component.html',
  styleUrls: ['./sismed.component.css']
})

export class SismedComponent implements OnInit {

  data : any[] = [] 

  constructor(private sismedService: SismedService) { }

  ngOnInit(): void {
    this.data = this.sismedService.generarInforme();
    console.log("la data desde el coso");
    console.log(this.data);
  }

}
