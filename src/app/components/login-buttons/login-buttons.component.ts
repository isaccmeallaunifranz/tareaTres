import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login-buttons',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './login-buttons.component.html',
  styleUrl: './login-buttons.component.css'
})
export class LoginButtonsComponent {
  buttons = [
    { label: 'LOGIN', color: 'green' },
    { label: 'REGISTRO', color: 'blue' },
    { label: 'INVITADO', color: 'orange' },
    { label: 'SALIR', color: 'red' }
  ];

  onButtonClick(label: string) {
    console.log('Clicked:', label);
  }
}
