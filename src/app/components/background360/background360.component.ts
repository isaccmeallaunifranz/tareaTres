import { Component, AfterViewInit, NgZone, ViewChild, ElementRef } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID, inject } from '@angular/core';
import * as THREE from 'three';

@Component({
    selector: 'app-background360',
    standalone: true,
    templateUrl: './background360.component.html',
    styleUrls: ['./background360.component.css']   // 👈 plural
  })
  
export class Background360Component implements AfterViewInit {
  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  
  private platformId = inject(PLATFORM_ID);
  private ngZone = inject(NgZone);
  
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private sphere!: THREE.Mesh;
  private textureLoader!: THREE.TextureLoader;
  
  private mouse = { x: 0, y: 0 };
  private isDragging = false;
  private previousMousePosition = { x: 0, y: 0 };

  ngAfterViewInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.ngZone.runOutsideAngular(() => {
        this.initThreeJS();
        this.createBackground360();
        this.setupMouseControls();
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
  
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, canvas: this.canvasRef.nativeElement });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setClearColor(0x000000, 1);
  
    const light = new THREE.AmbientLight(0xffffff, 1);
    this.scene.add(light);
  
    window.addEventListener('resize', () => this.onWindowResize());
  }
  
  private createBackground360() {
    const geometry = new THREE.SphereGeometry(500, 64, 32);
    
    // Intenta cargar desde assets primero
    this.textureLoader.load(
      '/assets/background-360.jpg',
      (texture) => this.createSphereWithTexture(geometry, texture),
      (progress) => console.log('Cargando imagen:', (progress.loaded / progress.total * 100) + '%'),
      () => this.loadFromUnsplash(geometry)
    );
  }

  private loadFromUnsplash(geometry: THREE.SphereGeometry) {
    console.log('Intentando cargar desde Unsplash...');
    this.textureLoader.load(
      'https://images.unsplash.com/photo-1590930298432-4567af25e674?q=80&w=1931&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      (texture) => this.createSphereWithTexture(geometry, texture),
      (progress) => console.log('Cargando imagen:', (progress.loaded / progress.total * 100) + '%'),
      (error) => {
        console.error('Error cargando imagen');
        this.createGradientBackground(geometry);
      }
    );
  }

  private createSphereWithTexture(geometry: THREE.SphereGeometry, texture: THREE.Texture) {
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      side: THREE.BackSide
    });
    this.sphere = new THREE.Mesh(geometry, material);
    this.scene.add(this.sphere);
    console.log('Imagen cargada correctamente');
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

  private setupMouseControls() {
    const canvas = this.canvasRef.nativeElement;
    
    canvas.addEventListener('mousedown', (e) => this.onMouseDown(e));
    canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
    canvas.addEventListener('mouseup', () => this.onMouseUp());
    canvas.addEventListener('mouseleave', () => this.onMouseUp());
  }

  private onMouseDown(event: MouseEvent) {
    this.isDragging = true;
    this.previousMousePosition = { x: event.clientX, y: event.clientY };
  }

  private onMouseMove(event: MouseEvent) {
    if (!this.isDragging || !this.sphere) return;

    const deltaX = event.clientX - this.previousMousePosition.x;
    const deltaY = event.clientY - this.previousMousePosition.y;

    // Rotar la esfera basado en el movimiento del mouse
    this.sphere.rotation.y += deltaX * 0.005;
    this.sphere.rotation.x += deltaY * 0.005;

    this.previousMousePosition = { x: event.clientX, y: event.clientY };
  }

  private onMouseUp() {
    this.isDragging = false;
  }

  getScene(): THREE.Scene {
    return this.scene;
  }

  getCamera(): THREE.PerspectiveCamera {
    return this.camera;
  }

  getRenderer(): THREE.WebGLRenderer {
    return this.renderer;
  }

  private animate = () => {
    requestAnimationFrame(this.animate);
    
    if (this.sphere && !this.isDragging) {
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
