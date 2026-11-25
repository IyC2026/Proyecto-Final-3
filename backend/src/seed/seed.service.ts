import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import {
  IUsuarioRepository,
  USUARIO_REPOSITORY,
  Usuario,
} from '../contexts/acceso-usuarios/domain/usuario.domain';
import {
  EJERCICIO_REPOSITORY,
  Ejercicio,
  IEjercicioRepository,
} from '../contexts/catalogo-ejercicios/domain/ejercicio.domain';
import {
  DEPORTISTA_REPOSITORY,
  Deportista,
  IDeportistaRepository,
} from '../contexts/gestion-alumnos/domain/deportista.domain';
import {
  HORARIO_REPOSITORY,
  HorarioTrabajo,
  IHorarioRepository,
} from '../contexts/gestion-horarios/domain/horario.domain';
import {
  EjercicioPlanificado,
  IRutinaRepository,
  RUTINA_REPOSITORY,
  Rutina,
} from '../contexts/planificacion-rutinas/domain/rutina.domain';
import {
  ENTRENAMIENTO_REPOSITORY,
  EntrenamientoRealizado,
  IEntrenamientoRepository,
  RegistroEjercicio,
} from '../contexts/seguimiento-entrenamiento/domain/entrenamiento.domain';

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @Inject(USUARIO_REPOSITORY) private readonly usuarioRepo: IUsuarioRepository,
    @Inject(DEPORTISTA_REPOSITORY) private readonly deportistaRepo: IDeportistaRepository,
    @Inject(EJERCICIO_REPOSITORY) private readonly ejercicioRepo: IEjercicioRepository,
    @Inject(RUTINA_REPOSITORY) private readonly rutinaRepo: IRutinaRepository,
    @Inject(ENTRENAMIENTO_REPOSITORY) private readonly entrenamientoRepo: IEntrenamientoRepository,
    @Inject(HORARIO_REPOSITORY) private readonly horarioRepo: IHorarioRepository,
  ) {}

  async onModuleInit() {
    if (process.env.DISABLE_SEED === 'true') return;

    const trainerExistente = await this.usuarioRepo.findByEmail('trainer@gym.com');
    if (trainerExistente) {
      const horariosExistentes = await this.horarioRepo.findByEntrenadorId(trainerExistente.id!);
      if (horariosExistentes.length === 0) {
        await this.seedHorarios(trainerExistente.id!);
      }
      return;
    }

    this.logger.log('Cargando datos iniciales del MVP de entrenamiento...');
    const hash = await bcrypt.hash('123456', 10);

    await this.usuarioRepo.save(
      Usuario.crear({ nombre: 'Admin Sistema', email: 'admin@gym.com', passwordHash: hash, rol: 'ADMIN' }),
    );
    const trainer = await this.usuarioRepo.save(
      Usuario.crear({
        nombre: 'Prof. Carlos Gómez',
        email: 'trainer@gym.com',
        passwordHash: hash,
        rol: 'PERSONAL_TRAINER',
      }),
    );
    const depUser = await this.usuarioRepo.save(
      Usuario.crear({
        nombre: 'Lucía Martínez',
        email: 'deportista@gym.com',
        passwordHash: hash,
        rol: 'DEPORTISTA',
      }),
    );

    const deportista = await this.deportistaRepo.save(
      Deportista.crear({
        usuarioId: depUser.id!,
        entrenadorId: trainer.id!,
        nombre: 'Lucía Martínez',
        email: 'deportista@gym.com',
        objetivo: 'Fuerza e hipertrofia',
      }),
    );

    const sentadilla = await this.ejercicioRepo.save(
      Ejercicio.crear({
        nombre: 'Sentadilla con barra',
        descripcion: 'Sentadilla libre profunda',
        grupoMuscular: 'Piernas',
      }),
    );
    const pressBanca = await this.ejercicioRepo.save(
      Ejercicio.crear({
        nombre: 'Press de banca plano',
        descripcion: 'Empuje horizontal con barra',
        grupoMuscular: 'Pecho',
      }),
    );
    const dominadas = await this.ejercicioRepo.save(
      Ejercicio.crear({
        nombre: 'Dominadas',
        descripcion: 'Tracción vertical peso corporal',
        grupoMuscular: 'Espalda',
      }),
    );

    const rutinaBase = await this.rutinaRepo.save(
      Rutina.crear({
        nombre: 'Fuerza Full Body A',
        descripcion: 'Rutina base de fuerza general',
        entrenadorId: trainer.id!,
        esBase: true,
        ejercicios: [
          EjercicioPlanificado.crear({
            ejercicioId: sentadilla.id!,
            ejercicioNombre: sentadilla.nombre,
            series: 4,
            repeticiones: 8,
            cargaObjetivo: 60,
            unidadCarga: 'kg',
            orden: 1,
          }),
          EjercicioPlanificado.crear({
            ejercicioId: pressBanca.id!,
            ejercicioNombre: pressBanca.nombre,
            series: 4,
            repeticiones: 8,
            cargaObjetivo: 45,
            unidadCarga: 'kg',
            orden: 2,
          }),
          EjercicioPlanificado.crear({
            ejercicioId: dominadas.id!,
            ejercicioNombre: dominadas.nombre,
            series: 3,
            repeticiones: 10,
            cargaObjetivo: 0,
            unidadCarga: 'corporal',
            orden: 3,
          }),
        ],
      }),
    );

    const adaptacion = rutinaBase.adaptarParaDeportista(
      deportista.id!,
      undefined,
      'Adaptación inicial para Lucía',
    );
    await this.rutinaRepo.saveAdaptacion(adaptacion);

    const haceUnaSemana = new Date(Date.now() - 7 * 86400000).toISOString();
    const hoy = new Date().toISOString();

    await this.entrenamientoRepo.save(
      EntrenamientoRealizado.registrar({
        deportistaId: deportista.id!,
        entrenadorId: trainer.id!,
        rutinaId: rutinaBase.id,
        rutinaNombre: rutinaBase.nombre,
        fecha: haceUnaSemana,
        observaciones: 'Buena técnica general',
        registros: [
          RegistroEjercicio.crear({
            ejercicioId: sentadilla.id!,
            ejercicioNombre: sentadilla.nombre,
            seriesRealizadas: 4,
            repeticionesRealizadas: 8,
            cargaUtilizada: 55,
            unidadCarga: 'kg',
            cargaObjetivoPlanificada: 60,
          }),
          RegistroEjercicio.crear({
            ejercicioId: pressBanca.id!,
            ejercicioNombre: pressBanca.nombre,
            seriesRealizadas: 4,
            repeticionesRealizadas: 8,
            cargaUtilizada: 42.5,
            unidadCarga: 'kg',
            cargaObjetivoPlanificada: 45,
          }),
        ],
      }),
    );

    await this.entrenamientoRepo.save(
      EntrenamientoRealizado.registrar({
        deportistaId: deportista.id!,
        entrenadorId: trainer.id!,
        rutinaId: rutinaBase.id,
        rutinaNombre: rutinaBase.nombre,
        fecha: hoy,
        observaciones: 'Progresión lograda',
        registros: [
          RegistroEjercicio.crear({
            ejercicioId: sentadilla.id!,
            ejercicioNombre: sentadilla.nombre,
            seriesRealizadas: 4,
            repeticionesRealizadas: 8,
            cargaUtilizada: 60,
            unidadCarga: 'kg',
            cargaObjetivoPlanificada: 60,
            molestias: 'Leve fatiga en cuádriceps',
          }),
          RegistroEjercicio.crear({
            ejercicioId: pressBanca.id!,
            ejercicioNombre: pressBanca.nombre,
            seriesRealizadas: 4,
            repeticionesRealizadas: 8,
            cargaUtilizada: 45,
            unidadCarga: 'kg',
            cargaObjetivoPlanificada: 45,
          }),
        ],
      }),
    );

    await this.seedHorarios(trainer.id!);
  }

  private async seedHorarios(entrenadorId: number) {
    const bloques = [
      { diaSemana: 'Lunes', horaInicio: '08:00', horaFin: '12:00', notas: 'Turno mañana' },
      { diaSemana: 'Miércoles', horaInicio: '08:00', horaFin: '12:00', notas: 'Turno mañana' },
      { diaSemana: 'Viernes', horaInicio: '16:00', horaFin: '20:00', notas: 'Turno tarde' },
    ];
    for (const b of bloques) {
      await this.horarioRepo.save(
        HorarioTrabajo.crear({
          entrenadorId,
          ...b,
        }),
      );
    }
  }
}
