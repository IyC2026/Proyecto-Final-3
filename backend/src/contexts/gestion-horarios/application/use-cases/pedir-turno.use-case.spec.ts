import {
  BusinessRuleViolationException,
  EntityNotFoundDomainException,
  ForbiddenDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
import {
  Deportista,
  IDeportistaRepository,
} from '../../../gestion-deportistas/domain/deportista.domain';
import {
  HorarioTrabajo,
  IHorarioRepository,
  IReservaTurnoRepository,
  obtenerLunesDeSemana,
  ReservaTurno,
} from '../../domain/horario.domain';
import { HorarioValidator } from '../../infrastructure/validators/horario.validator';
import { PedirTurnoUseCase } from './pedir-turno.use-case';

describe('PedirTurnoUseCase', () => {
  let horarioRepo: jest.Mocked<IHorarioRepository>;
  let reservaRepo: jest.Mocked<IReservaTurnoRepository>;
  let deportistaRepo: jest.Mocked<IDeportistaRepository>;
  let useCase: PedirTurnoUseCase;

  const crearPerfil = (entrenadorId = 22) =>
    Deportista.crear({
      id: 10,
      usuarioId: 100,
      entrenadorId,
      nombre: 'Deportista',
      email: 'deportista@example.com',
    });

  const diaActual = () =>
    ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][
      new Date().getDay()
    ];

  beforeEach(() => {
    horarioRepo = {
      findByEntrenadorId: jest.fn(),
      findById: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
    };
    reservaRepo = {
      findByHorarioIds: jest.fn(),
      findById: jest.fn(),
      findByDeportistaHorarioSemana: jest.fn().mockResolvedValue(null),
      save: jest.fn(async (reserva) => reserva),
      delete: jest.fn(),
      deleteByHorarioId: jest.fn(),
    };
    deportistaRepo = {
      findById: jest.fn(),
      findByUsuarioId: jest.fn(),
      findByEntrenadorId: jest.fn(),
      findAll: jest.fn(),
      save: jest.fn(),
    };
    useCase = new PedirTurnoUseCase(
      reservaRepo,
      deportistaRepo,
      new HorarioValidator(horarioRepo, reservaRepo),
    );
  });

  it('requires a profile and a schedule belonging to its trainer', async () => {
    const dto = { horario_id: 5, semana_inicio: obtenerLunesDeSemana(new Date()) };
    deportistaRepo.findByUsuarioId.mockResolvedValue(null);
    await expect(
      useCase.execute(dto, { id: 100, rol: 'DEPORTISTA' }),
    ).rejects.toThrow(EntityNotFoundDomainException);

    deportistaRepo.findByUsuarioId.mockResolvedValue(crearPerfil(23));
    horarioRepo.findById.mockResolvedValue(
      HorarioTrabajo.crear({
        id: 5,
        entrenadorId: 22,
        diaSemana: diaActual(),
        horaInicio: '09:00',
        horaFin: '10:00',
      }),
    );
    await expect(
      useCase.execute(dto, { id: 100, rol: 'DEPORTISTA' }),
    ).rejects.toThrow(ForbiddenDomainException);
  });

  it('rejects duplicate reservations and saves a valid request', async () => {
    const dto = { horario_id: 5, semana_inicio: obtenerLunesDeSemana(new Date()) };
    deportistaRepo.findByUsuarioId.mockResolvedValue(crearPerfil());
    horarioRepo.findById.mockResolvedValue(
      HorarioTrabajo.crear({
        id: 5,
        entrenadorId: 22,
        diaSemana: diaActual(),
        horaInicio: '09:00',
        horaFin: '10:00',
      }),
    );
    reservaRepo.findByDeportistaHorarioSemana.mockResolvedValue(
      ReservaTurno.crear({
        id: 4,
        horarioId: 5,
        deportistaId: 10,
        deportistaNombre: 'Deportista',
        semanaInicio: dto.semana_inicio,
      }),
    );
    await expect(
      useCase.execute(dto, { id: 100, rol: 'DEPORTISTA' }),
    ).rejects.toThrow(BusinessRuleViolationException);

    reservaRepo.findByDeportistaHorarioSemana.mockResolvedValue(null);
    await expect(
      useCase.execute(dto, { id: 100, rol: 'DEPORTISTA' }),
    ).resolves.toMatchObject({ horario_id: 5, deportista_id: 10 });
    expect(reservaRepo.save).toHaveBeenCalledTimes(1);
  });
});
