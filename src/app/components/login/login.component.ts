import { Component } from '@angular/core';
import { Background360Component } from '../background360/background360.component';
import { LoginButtonsComponent } from '../login-buttons/login-buttons.component';
import { LoginFormComponent } from '../login-form/login-form.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [Background360Component, LoginButtonsComponent, LoginFormComponent],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']   // 👈 corregido
})
export class LoginComponent {}
