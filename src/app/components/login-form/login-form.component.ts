import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-login-form',
  templateUrl: './login-form.component.html',
  styleUrls: ['./login-form.component.css']
})
export class LoginComponent {
  loginForm: FormGroup;

  constructor(private fb: FormBuilder) {
    // Formulario sin validaciones
    this.loginForm = this.fb.group({
      email: [''],
      password: [''],
      rememberMe: [false]
    });
  }

  onSubmit() {
    console.log('Datos ingresados:', this.loginForm.value);
    alert('Login exitoso con cualquier dato 🚀');
  }

  onGoogleLogin() {
    alert('Login con Google (demo)');
  }

  onGithubLogin() {
    alert('Login con GitHub (demo)');
  }
}
