import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';

type TipoTarea = 'Trabajo' | 'Casa' | 'Negocios';
type Pantalla = 'inicio' | 'nueva' | 'pendientes' | 'detalle';

interface Tarea {
  titulo: string;
  descripcion: string;
  tipo: TipoTarea;
  completada: boolean;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [FormsModule, IonContent, IonHeader, IonTitle, IonToolbar],
})
export class HomePage {
  private readonly clave = 'mis-tareas';

  tareas: Tarea[] = this.leerTareas();
  pantalla: Pantalla = 'inicio';
  seleccionada: Tarea | null = null;
  porEliminar: Tarea | null = null;

  titulo = '';
  descripcion = '';
  tipo: TipoTarea | '' = '';
  error = '';

  get pendientes(): Tarea[] {
    return this.tareas.filter(tarea => !tarea.completada);
  }

  get completadas(): number {
    return this.tareas.length - this.pendientes.length;
  }

  irA(pantalla: Pantalla): void {
    this.error = '';
    this.porEliminar = null;
    this.pantalla = pantalla;
  }

  abrirFormulario(): void {
    this.titulo = '';
    this.descripcion = '';
    this.tipo = '';
    this.irA('nueva');
  }

  guardar(): void {
    const titulo = this.titulo.trim();
    const descripcion = this.descripcion.trim();

    if (!titulo || !descripcion || !this.tipo) {
      this.error = 'Completá el título, la descripción y el tipo.';
      return;
    }

    const nueva: Tarea = {
      titulo,
      descripcion,
      tipo: this.tipo,
      completada: false,
    };

    if (this.guardarCambios([...this.tareas, nueva])) {
      this.irA('pendientes');
    }
  }

  verDetalle(tarea: Tarea): void {
    this.seleccionada = tarea;
    this.irA('detalle');
  }

  completar(tarea: Tarea): void {
    const actualizadas = this.tareas.map(actual =>
      actual === tarea ? { ...actual, completada: true } : actual
    );

    this.guardarCambios(actualizadas);
  }

  eliminar(tarea: Tarea): void {
    if (this.guardarCambios(this.tareas.filter(actual => actual !== tarea))) {
      this.porEliminar = null;
    }
  }

  private guardarCambios(tareas: Tarea[]): boolean {
    try {
      localStorage.setItem(this.clave, JSON.stringify(tareas));
      this.tareas = tareas;
      this.error = '';
      return true;
    } catch {
      this.error = 'No se pudo guardar el cambio en este dispositivo.';
      return false;
    }
  }

  private leerTareas(): Tarea[] {
    try {
      const datos = JSON.parse(localStorage.getItem(this.clave) ?? '[]');
      return Array.isArray(datos) ? datos : [];
    } catch {
      return [];
    }
  }
}