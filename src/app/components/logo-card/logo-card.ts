import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-logo-card',
  imports: [
      MatCardModule,
  ],
  templateUrl: './logo-card.html',
  styleUrl: './logo-card.css',
})
export class LogoCard {

}
