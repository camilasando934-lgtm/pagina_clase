
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, UsuarioAuth } from '../../services/auth.service';
import { CarritoService, ItemCarrito } from '../../services/carrito.service';

@Component({
  selector: 'app-productos',
  standalone: false,
  templateUrl: './productos.html',
  styleUrl: './productos.css',
})
export class Productos implements OnInit {
  productos: any[] = [];
  cargando = false;
  errorMsg = '';
  mensajePedido = '';

  usuario: UsuarioAuth | null = null;
  carritoItems: ItemCarrito[] = [];

  mostrarAuthModal = false;
  modoAuth: 'registro' | 'login' = 'registro';

  formAuth = {
    nombre: '',
    apellido: '',
    email: '',
    password: '',
    edad: 18,
    rol: 2 as 1 | 2,
  };

  private readonly imagenesLocales: Record<string, string> = {
    laptop: '/img/laptop.png',
    monitor: '/img/monitor.png',
    mouse: '/img/mouse.png',
    disco: '/img/disco%20ssd.png',
    memoria: '/img/memoria%20usb.png',
    adaptador: '/img/adaptador%20USB.png',
    cable: '/img/cable.png',
    cableUtp: '/img/cable%20UTP.png',
    audifonos: '/img/audifonos.png',
    microfono: '/img/microfono%20usb.png',
    miniPc: '/img/mini%20pc.png',
    teclado: '/img/teclado.png',
    cuaderno: '/img/cuaderno.png',
    generico: '/img/laptop.png',
  };

  constructor(
    private authService: AuthService,
    private carritoService: CarritoService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.usuario = this.authService.getUsuario();
    this.carritoService.items$.subscribe((items) => {
      this.carritoItems = items;
      this.cdr.detectChanges();
    });
    this.cargarProductos();
  }

  get totalCarrito(): number {
    return this.carritoService.total();
  }

  cargarProductos(): void {
    this.cargando = true;
    this.errorMsg = '';

    fetch('http://127.0.0.1:8000/productos', {
      headers: this.authService.getToken()
        ? { Authorization: `Bearer ${this.authService.getToken()}` }
        : {},
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('Error al cargar productos');
        return res.json();
      })
      .then((data) => {
        this.productos = Array.isArray(data) ? data : data.productos ?? [];
        this.cargando = false;
        this.cdr.detectChanges();
      })
      .catch((err) => {
        this.errorMsg = err?.message || 'No se pudieron cargar los productos.';
        this.cargando = false;
        this.cdr.detectChanges();
      });
  }

  onAgregarCarrito(producto: any): void {
    if (!this.authService.isLoggedIn()) {
      this.modoAuth = 'registro';
      this.mostrarAuthModal = true;
      return;
    }
    this.carritoService.agregar(producto);
  }

  enviarAuth(): void {
    if (this.modoAuth === 'login') {
      this.authService.login(this.formAuth.email, this.formAuth.password).subscribe({
        next: () => {
          this.usuario = this.authService.getUsuario();
          this.mostrarAuthModal = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.errorMsg = 'Credenciales inválidas.';
          this.cdr.detectChanges();
        },
      });
      return;
    }

    this.authService.register(this.formAuth as any).subscribe({
      next: () => {
        this.authService.login(this.formAuth.email, this.formAuth.password).subscribe({
          next: () => {
            this.usuario = this.authService.getUsuario();
            this.mostrarAuthModal = false;
            this.cdr.detectChanges();
          },
        });
      },
      error: () => {
        this.errorMsg = 'No se pudo completar el registro.';
        this.cdr.detectChanges();
      },
    });
  }

  vaciarCarrito(): void {
    this.carritoService.vaciar();
  }

  pagarCarrito(): void {
    const pedido = this.carritoService.pagar();
    if (pedido) {
      this.mensajePedido = `Pedido ${pedido.id} registrado.`;
      this.router.navigate(['/pedidos']);
    }
  }

  cerrarSesion(): void {
    this.authService.logout();
    this.usuario = null;
    this.router.navigate(['/login']);
  }

  getImagen(producto: { nombre?: string; imagen?: string }): string {
    const n = (producto?.nombre || '').toLowerCase();
    if (n.includes('portátil') || n.includes('portatil') || n.includes('laptop') || n.includes('mochila')) {
      return this.imagenesLocales['laptop'];
    }
    if (n.includes('monitor')) return this.imagenesLocales['monitor'];
    if (n.includes('mouse')) return this.imagenesLocales['mouse'];
    if (n.includes('disco') || n.includes('hdd') || n.includes('ssd')) return this.imagenesLocales['disco'];
    if (n.includes('adaptador') || n.includes('wifi')) return this.imagenesLocales['adaptador'];
    if (n.includes('microsd') || n.includes('memoria') || n.includes('usb')) return this.imagenesLocales['memoria'];
    if (n.includes('utp')) return this.imagenesLocales['cableUtp'];
    if (n.includes('cable')) return this.imagenesLocales['cable'];
    if (n.includes('audífono') || n.includes('audifono')) return this.imagenesLocales['audifonos'];
    if (n.includes('micrófono') || n.includes('microfono')) return this.imagenesLocales['microfono'];
    if (n.includes('mini pc')) return this.imagenesLocales['miniPc'];
    if (n.includes('teclado')) return this.imagenesLocales['teclado'];
    if (n.includes('cuaderno')) return this.imagenesLocales['cuaderno'];

    if (producto?.imagen && producto.imagen.trim()) {
      return producto.imagen.trim();
    }
    return this.imagenesLocales['generico'];
  }

  onImgError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (!img.dataset['fallback']) {
      img.dataset['fallback'] = '1';
      img.src = '/img/laptop.png';
    }
  }
}

