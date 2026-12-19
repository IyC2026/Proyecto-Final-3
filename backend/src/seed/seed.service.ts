import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import {
  IUsuarioRepository,
  USUARIO_REPOSITORY,
  Usuario,
} from '../contexts/acceso-usuarios/domain/usuario.domain';
import {
  CATEGORIA_EJERCICIO_REPOSITORY,
  CategoriaEjercicio,
  EJERCICIO_REPOSITORY,
  Ejercicio,
  ICategoriaEjercicioRepository,
  IEjercicioRepository,
} from '../contexts/catalogo-ejercicios/domain/ejercicio.domain';
import {
  DEPORTISTA_REPOSITORY,
  Deportista,
  IDeportistaRepository,
} from '../contexts/gestion-deportistas/domain/deportista.domain';
import {
  HORARIO_REPOSITORY,
  HorarioTrabajo,
  IHorarioRepository,
  IReservaTurnoRepository,
  obtenerLunesDeSemana,
  RESERVA_TURNO_REPOSITORY,
  ReservaTurno,
  sumarDiasIso,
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

const CATEGORIAS_INICIALES = [
  'Piernas',
  'Pecho',
  'Espalda',
  'Hombros',
  'Bíceps',
  'Tríceps',
  'Glúteos',
  'Isquiotibiales',
  'Core / Abdomen',
  'Cardio / Funcional',
];

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @Inject(USUARIO_REPOSITORY) private readonly usuarioRepo: IUsuarioRepository,
    @Inject(DEPORTISTA_REPOSITORY) private readonly deportistaRepo: IDeportistaRepository,
    @Inject(EJERCICIO_REPOSITORY) private readonly ejercicioRepo: IEjercicioRepository,
    @Inject(CATEGORIA_EJERCICIO_REPOSITORY)
    private readonly categoriaRepo: ICategoriaEjercicioRepository,
    @Inject(RUTINA_REPOSITORY) private readonly rutinaRepo: IRutinaRepository,
    @Inject(ENTRENAMIENTO_REPOSITORY) private readonly entrenamientoRepo: IEntrenamientoRepository,
    @Inject(HORARIO_REPOSITORY) private readonly horarioRepo: IHorarioRepository,
    @Inject(RESERVA_TURNO_REPOSITORY) private readonly reservaRepo: IReservaTurnoRepository,
  ) {}

  async onModuleInit() {
    if (process.env.DISABLE_SEED === 'true') return;

    await this.seedCategoriasBase();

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
        descripcion: 'Sentadilla libre profunda con barra',
        grupoMuscular: 'Piernas',
      }),
    );
    const prensa = await this.ejercicioRepo.save(
      Ejercicio.crear({
        nombre: 'Prensa de piernas 45°',
        descripcion: 'Empuje de piernas en máquina inclinada',
        grupoMuscular: 'Piernas',
      }),
    );
    const pesoMuertoRumano = await this.ejercicioRepo.save(
      Ejercicio.crear({
        nombre: 'Peso muerto rumano',
        descripcion: 'Bisagra de cadera con barra para cadena posterior',
        grupoMuscular: 'Isquiotibiales',
      }),
    );
    const pressBanca = await this.ejercicioRepo.save(
      Ejercicio.crear({
        nombre: 'Press de banca plano',
        descripcion: 'Empuje horizontal con barra en banco plano',
        grupoMuscular: 'Pecho',
      }),
    );
    const aperturas = await this.ejercicioRepo.save(
      Ejercicio.crear({
        nombre: 'Aperturas con mancuernas',
        descripcion: 'Aislamiento de pectoral en banco plano',
        grupoMuscular: 'Pecho',
      }),
    );
    const dominadas = await this.ejercicioRepo.save(
      Ejercicio.crear({
        nombre: 'Dominadas',
        descripcion: 'Tracción vertical con peso corporal',
        grupoMuscular: 'Espalda',
      }),
    );
    const remoBarra = await this.ejercicioRepo.save(
      Ejercicio.crear({
        nombre: 'Remo con barra',
        descripcion: 'Tracción horizontal con barra',
        grupoMuscular: 'Espalda',
      }),
    );
    const pressMilitar = await this.ejercicioRepo.save(
      Ejercicio.crear({
        nombre: 'Press militar con mancuernas',
        descripcion: 'Empuje vertical sentado para hombros',
        grupoMuscular: 'Hombros',
      }),
    );
    const curlBiceps = await this.ejercicioRepo.save(
      Ejercicio.crear({
        nombre: 'Curl de bíceps con barra',
        descripcion: 'Flexión de codos con barra recta o Z',
        grupoMuscular: 'Bíceps',
      }),
    );
    const fondos = await this.ejercicioRepo.save(
      Ejercicio.crear({
        nombre: 'Fondos en paralelas',
        descripcion: 'Empuje vertical en paralelas para tríceps y pecho',
        grupoMuscular: 'Tríceps',
      }),
    );
    const plancha = await this.ejercicioRepo.save(
      Ejercicio.crear({
        nombre: 'Plancha abdominal',
        descripcion: 'Isométrico de zona media (segundos por serie)',
        grupoMuscular: 'Core / Abdomen',
      }),
    );

    const rutinaBase = await this.rutinaRepo.save(
      Rutina.crear({
        nombre: 'Fuerza Full Body A',
        descripcion: 'Plan semanal dividido en Tren Inferior, Empuje y Tracción (3 días)',
        entrenadorId: trainer.id!,
        esBase: true,
        ejercicios: [
          EjercicioPlanificado.crear({
            ejercicioId: sentadilla.id!,
            ejercicioNombre: sentadilla.nombre,
            dia: 'Día 1',
            series: 4,
            repeticiones: 8,
            cargaObjetivo: 60,
            unidadCarga: 'kg',
            orden: 1,
          }),
          EjercicioPlanificado.crear({
            ejercicioId: pesoMuertoRumano.id!,
            ejercicioNombre: pesoMuertoRumano.nombre,
            dia: 'Día 1',
            series: 3,
            repeticiones: 10,
            cargaObjetivo: 55,
            unidadCarga: 'kg',
            orden: 2,
          }),
          EjercicioPlanificado.crear({
            ejercicioId: prensa.id!,
            ejercicioNombre: prensa.nombre,
            dia: 'Día 1',
            series: 3,
            repeticiones: 12,
            cargaObjetivo: 110,
            unidadCarga: 'kg',
            orden: 3,
          }),
          EjercicioPlanificado.crear({
            ejercicioId: plancha.id!,
            ejercicioNombre: plancha.nombre,
            dia: 'Día 1',
            series: 3,
            repeticiones: 45,
            cargaObjetivo: 0,
            unidadCarga: 'corporal',
            orden: 4,
          }),
          EjercicioPlanificado.crear({
            ejercicioId: pressBanca.id!,
            ejercicioNombre: pressBanca.nombre,
            dia: 'Día 2',
            series: 4,
            repeticiones: 8,
            cargaObjetivo: 47.5,
            unidadCarga: 'kg',
            orden: 1,
          }),
          EjercicioPlanificado.crear({
            ejercicioId: pressMilitar.id!,
            ejercicioNombre: pressMilitar.nombre,
            dia: 'Día 2',
            series: 3,
            repeticiones: 10,
            cargaObjetivo: 14,
            unidadCarga: 'kg',
            orden: 2,
          }),
          EjercicioPlanificado.crear({
            ejercicioId: aperturas.id!,
            ejercicioNombre: aperturas.nombre,
            dia: 'Día 2',
            series: 3,
            repeticiones: 12,
            cargaObjetivo: 12,
            unidadCarga: 'kg',
            orden: 3,
          }),
          EjercicioPlanificado.crear({
            ejercicioId: fondos.id!,
            ejercicioNombre: fondos.nombre,
            dia: 'Día 2',
            series: 3,
            repeticiones: 10,
            cargaObjetivo: 0,
            unidadCarga: 'corporal',
            orden: 4,
          }),
          EjercicioPlanificado.crear({
            ejercicioId: dominadas.id!,
            ejercicioNombre: dominadas.nombre,
            dia: 'Día 3',
            series: 4,
            repeticiones: 8,
            cargaObjetivo: 0,
            unidadCarga: 'corporal',
            orden: 1,
          }),
          EjercicioPlanificado.crear({
            ejercicioId: remoBarra.id!,
            ejercicioNombre: remoBarra.nombre,
            dia: 'Día 3',
            series: 4,
            repeticiones: 10,
            cargaObjetivo: 50,
            unidadCarga: 'kg',
            orden: 2,
          }),
          EjercicioPlanificado.crear({
            ejercicioId: curlBiceps.id!,
            ejercicioNombre: curlBiceps.nombre,
            dia: 'Día 3',
            series: 3,
            repeticiones: 12,
            cargaObjetivo: 22.5,
            unidadCarga: 'kg',
            orden: 3,
          }),
        ],
      }),
    );

    const adaptacion = rutinaBase.adaptarParaDeportista(
      deportista.id!,
      undefined,
      'Adaptación vigente de 3 días para Lucía Martínez',
    );
    await this.rutinaRepo.saveAdaptacion(adaptacion);

    const fechaHaceDias = (dias: number) => {
      const d = new Date();
      d.setDate(d.getDate() - dias);
      d.setHours(10, 30, 0, 0);
      return d.toISOString();
    };

    const sesionesEjemplo = [
      // Semana -2
      {
        fecha: fechaHaceDias(16),
        observaciones: 'Inicio del ciclo — buena técnica general',
        registros: [
          RegistroEjercicio.crear({
            ejercicioId: sentadilla.id!,
            ejercicioNombre: sentadilla.nombre,
            dia: 'Día 1',
            orden: 1,
            seriesRealizadas: 4,
            repeticionesRealizadas: 8,
            cargaUtilizada: 50,
            unidadCarga: 'kg',
            cargaObjetivoPlanificada: 60,
          }),
          RegistroEjercicio.crear({
            ejercicioId: pesoMuertoRumano.id!,
            ejercicioNombre: pesoMuertoRumano.nombre,
            dia: 'Día 1',
            orden: 2,
            seriesRealizadas: 3,
            repeticionesRealizadas: 10,
            cargaUtilizada: 45,
            unidadCarga: 'kg',
            cargaObjetivoPlanificada: 55,
          }),
          RegistroEjercicio.crear({
            ejercicioId: prensa.id!,
            ejercicioNombre: prensa.nombre,
            dia: 'Día 1',
            orden: 3,
            seriesRealizadas: 3,
            repeticionesRealizadas: 12,
            cargaUtilizada: 95,
            unidadCarga: 'kg',
            cargaObjetivoPlanificada: 110,
          }),
        ],
      },
      {
        fecha: fechaHaceDias(14),
        observaciones: 'Sesión de empuje controlada',
        registros: [
          RegistroEjercicio.crear({
            ejercicioId: pressBanca.id!,
            ejercicioNombre: pressBanca.nombre,
            dia: 'Día 2',
            orden: 1,
            seriesRealizadas: 4,
            repeticionesRealizadas: 8,
            cargaUtilizada: 40,
            unidadCarga: 'kg',
            cargaObjetivoPlanificada: 47.5,
          }),
          RegistroEjercicio.crear({
            ejercicioId: pressMilitar.id!,
            ejercicioNombre: pressMilitar.nombre,
            dia: 'Día 2',
            orden: 2,
            seriesRealizadas: 3,
            repeticionesRealizadas: 10,
            cargaUtilizada: 12,
            unidadCarga: 'kg',
            cargaObjetivoPlanificada: 14,
          }),
          RegistroEjercicio.crear({
            ejercicioId: aperturas.id!,
            ejercicioNombre: aperturas.nombre,
            dia: 'Día 2',
            orden: 3,
            seriesRealizadas: 3,
            repeticionesRealizadas: 12,
            cargaUtilizada: 10,
            unidadCarga: 'kg',
            cargaObjetivoPlanificada: 12,
          }),
        ],
      },
      {
        fecha: fechaHaceDias(12),
        observaciones: 'Buen ritmo en tracción',
        registros: [
          RegistroEjercicio.crear({
            ejercicioId: dominadas.id!,
            ejercicioNombre: dominadas.nombre,
            dia: 'Día 3',
            orden: 1,
            seriesRealizadas: 4,
            repeticionesRealizadas: 8,
            cargaUtilizada: 0,
            unidadCarga: 'corporal',
            cargaObjetivoPlanificada: 0,
          }),
          RegistroEjercicio.crear({
            ejercicioId: remoBarra.id!,
            ejercicioNombre: remoBarra.nombre,
            dia: 'Día 3',
            orden: 2,
            seriesRealizadas: 4,
            repeticionesRealizadas: 10,
            cargaUtilizada: 42.5,
            unidadCarga: 'kg',
            cargaObjetivoPlanificada: 50,
          }),
          RegistroEjercicio.crear({
            ejercicioId: curlBiceps.id!,
            ejercicioNombre: curlBiceps.nombre,
            dia: 'Día 3',
            orden: 3,
            seriesRealizadas: 3,
            repeticionesRealizadas: 12,
            cargaUtilizada: 17.5,
            unidadCarga: 'kg',
            cargaObjetivoPlanificada: 22.5,
          }),
        ],
      },
      // Semana -1
      {
        fecha: fechaHaceDias(9),
        observaciones: 'Subimos carga en sentadilla y prensa',
        registros: [
          RegistroEjercicio.crear({
            ejercicioId: sentadilla.id!,
            ejercicioNombre: sentadilla.nombre,
            dia: 'Día 1',
            orden: 1,
            seriesRealizadas: 4,
            repeticionesRealizadas: 8,
            cargaUtilizada: 55,
            unidadCarga: 'kg',
            cargaObjetivoPlanificada: 60,
            molestias: 'Leve fatiga en cuádriceps en la última serie',
          }),
          RegistroEjercicio.crear({
            ejercicioId: pesoMuertoRumano.id!,
            ejercicioNombre: pesoMuertoRumano.nombre,
            dia: 'Día 1',
            orden: 2,
            seriesRealizadas: 3,
            repeticionesRealizadas: 10,
            cargaUtilizada: 50,
            unidadCarga: 'kg',
            cargaObjetivoPlanificada: 55,
          }),
          RegistroEjercicio.crear({
            ejercicioId: prensa.id!,
            ejercicioNombre: prensa.nombre,
            dia: 'Día 1',
            orden: 3,
            seriesRealizadas: 3,
            repeticionesRealizadas: 12,
            cargaUtilizada: 105,
            unidadCarga: 'kg',
            cargaObjetivoPlanificada: 110,
          }),
          RegistroEjercicio.crear({
            ejercicioId: curlBiceps.id!,
            ejercicioNombre: curlBiceps.nombre,
            dia: 'Extra',
            orden: 999,
            seriesRealizadas: 3,
            repeticionesRealizadas: 10,
            cargaUtilizada: 20,
            unidadCarga: 'kg',
            esExtra: true,
          }),
        ],
      },
      {
        fecha: fechaHaceDias(7),
        observaciones: 'Progresión sólida en press de banca',
        registros: [
          RegistroEjercicio.crear({
            ejercicioId: pressBanca.id!,
            ejercicioNombre: pressBanca.nombre,
            dia: 'Día 2',
            orden: 1,
            seriesRealizadas: 4,
            repeticionesRealizadas: 8,
            cargaUtilizada: 45,
            unidadCarga: 'kg',
            cargaObjetivoPlanificada: 47.5,
          }),
          RegistroEjercicio.crear({
            ejercicioId: pressMilitar.id!,
            ejercicioNombre: pressMilitar.nombre,
            dia: 'Día 2',
            orden: 2,
            seriesRealizadas: 3,
            repeticionesRealizadas: 10,
            cargaUtilizada: 14,
            unidadCarga: 'kg',
            cargaObjetivoPlanificada: 14,
          }),
          RegistroEjercicio.crear({
            ejercicioId: aperturas.id!,
            ejercicioNombre: aperturas.nombre,
            dia: 'Día 2',
            orden: 3,
            seriesRealizadas: 3,
            repeticionesRealizadas: 12,
            cargaUtilizada: 12,
            unidadCarga: 'kg',
            cargaObjetivoPlanificada: 12,
          }),
        ],
      },
      {
        fecha: fechaHaceDias(5),
        observaciones: 'Remo con barra firme',
        registros: [
          RegistroEjercicio.crear({
            ejercicioId: dominadas.id!,
            ejercicioNombre: dominadas.nombre,
            dia: 'Día 3',
            orden: 1,
            seriesRealizadas: 4,
            repeticionesRealizadas: 8,
            cargaUtilizada: 0,
            unidadCarga: 'corporal',
            cargaObjetivoPlanificada: 0,
          }),
          RegistroEjercicio.crear({
            ejercicioId: remoBarra.id!,
            ejercicioNombre: remoBarra.nombre,
            dia: 'Día 3',
            orden: 2,
            seriesRealizadas: 4,
            repeticionesRealizadas: 10,
            cargaUtilizada: 47.5,
            unidadCarga: 'kg',
            cargaObjetivoPlanificada: 50,
          }),
          RegistroEjercicio.crear({
            ejercicioId: curlBiceps.id!,
            ejercicioNombre: curlBiceps.nombre,
            dia: 'Día 3',
            orden: 3,
            seriesRealizadas: 3,
            repeticionesRealizadas: 12,
            cargaUtilizada: 20,
            unidadCarga: 'kg',
            cargaObjetivoPlanificada: 22.5,
          }),
        ],
      },
      // Semana actual
      {
        fecha: fechaHaceDias(0),
        observaciones: 'Objetivo cumplido en tren inferior',
        registros: [
          RegistroEjercicio.crear({
            ejercicioId: sentadilla.id!,
            ejercicioNombre: sentadilla.nombre,
            dia: 'Día 1',
            orden: 1,
            seriesRealizadas: 4,
            repeticionesRealizadas: 8,
            cargaUtilizada: 60,
            unidadCarga: 'kg',
            cargaObjetivoPlanificada: 60,
          }),
          RegistroEjercicio.crear({
            ejercicioId: pesoMuertoRumano.id!,
            ejercicioNombre: pesoMuertoRumano.nombre,
            dia: 'Día 1',
            orden: 2,
            seriesRealizadas: 3,
            repeticionesRealizadas: 10,
            cargaUtilizada: 55,
            unidadCarga: 'kg',
            cargaObjetivoPlanificada: 55,
          }),
          RegistroEjercicio.crear({
            ejercicioId: prensa.id!,
            ejercicioNombre: prensa.nombre,
            dia: 'Día 1',
            orden: 3,
            seriesRealizadas: 3,
            repeticionesRealizadas: 12,
            cargaUtilizada: 110,
            unidadCarga: 'kg',
            cargaObjetivoPlanificada: 110,
          }),
          RegistroEjercicio.crear({
            ejercicioId: plancha.id!,
            ejercicioNombre: plancha.nombre,
            dia: 'Día 1',
            orden: 4,
            seriesRealizadas: 3,
            repeticionesRealizadas: 45,
            cargaUtilizada: 0,
            unidadCarga: 'corporal',
            cargaObjetivoPlanificada: 0,
          }),
        ],
      },
    ];

    for (const s of sesionesEjemplo) {
      await this.entrenamientoRepo.save(
        EntrenamientoRealizado.registrar({
          deportistaId: deportista.id!,
          entrenadorId: trainer.id!,
          rutinaId: rutinaBase.id,
          rutinaNombre: rutinaBase.nombre,
          fecha: s.fecha,
          observaciones: s.observaciones,
          registros: s.registros,
        }),
      );
    }

    const horariosCreados = await this.seedHorarios(trainer.id!);
    await this.seedReservasEjemplo(deportista.id!, deportista.nombre, horariosCreados);
  }

  private async seedCategoriasBase() {
    const actuales = await this.categoriaRepo.findAll(true);
    const nombresExistentes = new Set(actuales.map((c) => c.nombre.toLowerCase()));

    for (const nombre of CATEGORIAS_INICIALES) {
      if (!nombresExistentes.has(nombre.toLowerCase())) {
        await this.categoriaRepo.save(CategoriaEjercicio.crear({ nombre }));
        nombresExistentes.add(nombre.toLowerCase());
      }
    }

    // Asegurar que cualquier grupo muscular ya presente en ejercicios existentes tenga su categoría
    const ejerciciosExistentes = await this.ejercicioRepo.findAll();
    for (const ej of ejerciciosExistentes) {
      if (!nombresExistentes.has(ej.grupoMuscular.toLowerCase())) {
        await this.categoriaRepo.save(CategoriaEjercicio.crear({ nombre: ej.grupoMuscular }));
        nombresExistentes.add(ej.grupoMuscular.toLowerCase());
      }
    }
  }

  private async seedHorarios(entrenadorId: number): Promise<HorarioTrabajo[]> {
    const bloques = [
      { diaSemana: 'Lunes', horaInicio: '08:00', horaFin: '12:00', notas: 'Turno mañana' },
      { diaSemana: 'Martes', horaInicio: '17:00', horaFin: '21:00', notas: 'Turno tarde' },
      { diaSemana: 'Miércoles', horaInicio: '08:00', horaFin: '12:00', notas: 'Turno mañana' },
      { diaSemana: 'Jueves', horaInicio: '17:00', horaFin: '21:00', notas: 'Turno tarde' },
      { diaSemana: 'Viernes', horaInicio: '16:00', horaFin: '20:00', notas: 'Turno tarde' },
      { diaSemana: 'Sábado', horaInicio: '09:00', horaFin: '13:00', notas: 'Turno sábado' },
    ];
    const guardados: HorarioTrabajo[] = [];
    for (const b of bloques) {
      guardados.push(
        await this.horarioRepo.save(
          HorarioTrabajo.crear({
            entrenadorId,
            ...b,
          }),
        ),
      );
    }
    return guardados;
  }

  private async seedReservasEjemplo(
    deportistaId: number,
    deportistaNombre: string,
    horarios: HorarioTrabajo[],
  ) {
    const ahora = new Date();
    const lunesActual = obtenerLunesDeSemana(ahora);
    const lunesProxima = sumarDiasIso(lunesActual, 7);
    const hoyIdx = (ahora.getDay() + 6) % 7;
    const ordenDias = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];

    const horarioFuturoSemanaActual = horarios.find((h) => {
      const norm = h.diaSemana
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      const idx = ordenDias.indexOf(norm);
      return idx >= hoyIdx;
    });

    if (horarioFuturoSemanaActual?.id) {
      await this.reservaRepo.save(
        ReservaTurno.crear({
          horarioId: horarioFuturoSemanaActual.id,
          deportistaId,
          deportistaNombre,
          semanaInicio: lunesActual,
        }),
      );
    }

    if (horarios[0]?.id) {
      await this.reservaRepo.save(
        ReservaTurno.crear({
          horarioId: horarios[0].id,
          deportistaId,
          deportistaNombre,
          semanaInicio: lunesProxima,
        }),
      );
    }
  }
}
