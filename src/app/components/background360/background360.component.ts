import { Component, AfterViewInit, NgZone } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID, inject } from '@angular/core';
import * as THREE from 'three';

@Component({
  selector: 'app-background360',
  standalone: true,
  templateUrl: './background360.component.html',
  styleUrl: './background360.component.css'
})
export class Background360Component implements AfterViewInit {
  private platformId = inject(PLATFORM_ID);
  private ngZone = inject(NgZone);
  
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private sphere!: THREE.Mesh;
  private textureLoader!: THREE.TextureLoader;

  ngAfterViewInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.ngZone.runOutsideAngular(() => {
        this.initThreeJS();
        this.createBackground360();
        this.animate();
      });
    }
  }

  private initThreeJS() {
    this.scene = new THREE.Scene();
    this.textureLoader = new THREE.TextureLoader();
    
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
  
  private createBackground360() {
    const geometry = new THREE.SphereGeometry(500, 64, 32);
    
    this.textureLoader.load(
      '/assets/background-360.jpg',
      (texture) => {
        const material = new THREE.MeshBasicMaterial({
          map: texture,
          side: THREE.BackSide
        });
        this.sphere = new THREE.Mesh(geometry, material);
        this.scene.add(this.sphere);
        console.log('Imagen 360 cargada correctamente');
      },
      (progress) => {
        console.log('Cargando imagen:', (progress.loaded / progress.total * 100) + '%');
      },
      (error) => {
        console.error('Error cargando imagen 360');
        console.error('Verify that background-360.jpg exists in src/assets/ folder');
        console.error('Full error:', error);
        this.createGradientBackground(geometry);
      }
    );
  }

  private createGradientBackground(geometry: THREE.SphereGeometry) {
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;
    
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#1a1a2e');
    gradient.addColorStop(0.5, '#16213e');
    gradient.addColorStop(1, '#0f3460');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.MeshBasicMaterial({ map: texture, side: THREE.BackSide });
    this.sphere = new THREE.Mesh(geometry, material);
    this.scene.add(this.sphere);
  }

  private animate = () => {
    requestAnimationFrame(this.animate);
    
    if (this.sphere) {
      this.sphere.rotation.y += 0.00005;
    }

    this.renderer.render(this.scene, this.camera);
  };

  private onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }
}
