import { Component, AfterViewInit, NgZone } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID, inject } from '@angular/core';
import * as THREE from 'three';
import { Background360Component } from '../background360/background360.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [Background360Component],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements AfterViewInit {
  private platformId = inject(PLATFORM_ID);
  private ngZone = inject(NgZone);
  
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private buttons: THREE.Mesh[] = [];

  ngAfterViewInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.ngZone.runOutsideAngular(() => {
        this.initThreeJS();
        this.createButtons();
        this.animate();
      });
    }
  }

  private initThreeJS() {
    this.scene = new THREE.Scene();
    
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      10000
    );
    this.camera.position.set(0, 0, 0);
  
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setClearColor(0x000000);
    document.body.appendChild(this.renderer.domElement);
  
    const light = new THREE.AmbientLight(0xffffff, 1);
    this.scene.add(light);
  
    window.addEventListener('resize', () => this.onWindowResize());
  }

  private createButtons() {
    const buttonConfigs = [
      { position: [-8, 3, -5], label: 'LOGIN', color: 0x00ff00 },
      { position: [8, 3, -5], label: 'REGISTRO', color: 0x0088ff },
      { position: [-8, -3, -5], label: 'INVITADO', color: 0xff8800 },
      { position: [8, -3, -5], label: 'SALIR', color: 0xff0000 }
    ];

    buttonConfigs.forEach(config => {
      const button = this.createButton(
        config.label,
        config.color,
        config.position as [number, number, number]
      );
      this.buttons.push(button);
      this.scene.add(button);
    });
  }

  private createButton(label: string, color: number, position: [number, number, number]): THREE.Mesh {
    const geometry = new THREE.BoxGeometry(3, 1.5, 0.5);
    const material = new THREE.MeshPhongMaterial({ 
      color,
      emissive: color,
      emissiveIntensity: 0.3
    });
    const button = new THREE.Mesh(geometry, material);
    button.position.set(...position);
    (button as any).label = label;
    return button;
  }

  private animate = () => {
    requestAnimationFrame(this.animate);

    this.buttons.forEach(button => {
      button.rotation.x += 0.005;
      button.rotation.y += 0.005;
    });

    this.renderer.render(this.scene, this.camera);
  };

  private onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }
}