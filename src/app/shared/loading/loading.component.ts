import { AsyncPipe } from '@angular/common';
import { Component } from '@angular/core';
import { LoadingService } from 'src/app/loading.service';

@Component({
  selector: 'app-loading',
  imports: [AsyncPipe],
  templateUrl: './loading.component.html',
  styleUrl: './loading.component.css'
})
export class LoadingComponent {

  constructor(
    public loadingService: LoadingService
  ) {

  }

}
