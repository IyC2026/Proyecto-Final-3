import {
  EntityNotFoundDomainException,
  ForbiddenDomainException,
} from '../../../shared/domain/exceptions/domain.exception';
import {
  IUsuarioRepository,
  Usuario,
} from '../../acceso-usuarios/domain/usuario.domain';
import {
  Deportista,
  IDeportistaRepository,
} from '../../gestion-deportistas/domain/deportista.domain';
import {
  HorarioTrabajo,
  IHorarioRepository,
  IReservaTurnoRepository,
  obtenerLunesDeSemana,
  ReservaTurno,
} from '../domain/horario.domain';
import { HorarioQueryService } from './queries/horario-query.service';
import { CancelarTurnoUseCase } from './use-cases/cancelar-turno.use-case';

describe('schedule queries and cancellation', () => {
  let horarioRepo: jest.Mocked<IHorarioRepository>;
  let reservaRepo: jest.Mocked<IReservaTurnoRepository>;
  let deportistaRepo: jest.Mocked<IDeportistaRepository>;
  let usuarioRepo: jest.Mocked<IUsuarioRepository>;

  const horario = (id = 5, entrenadorId = 22) =>
    HorarioTrabajo.crear({
      id,
      entrenadorId,
      diaSemana: 'lunes',
      horaInicio: '09:00',
      horaFin: '10:00',
    });

  const perfil = (id = 10, usuarioId = 100, entrenadorId = 22) =>
    Deportista.crear({
      id,
      usuarioId,
      entrenadorId,
      nombre: 'Deportista',
      email: 'deportista@example.com',
    });

  const reserva = () =>
    ReservaTurno.crear({
      id: 8,
      horarioId: 5,
      deportistaId: 10,
      deportistaNombre: 'Deportista',
      semanaInicio: obtenerLunesDeSemana(new Date()),
    });

  const trainer = (id: number) =>
    Usuario.crear({
      id,
      nombre: 'Trainer',
      email: `trainer${id}@example.com`,
      passwordHash: 'hash',
      rol: 'PERSONAL_TRAINER',
    });

  beforeEach(() => {
    horarioRepo = {
      findByEntrenadorId: jest.fn().mockResolvedValue([]),
      findById: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
    };
    reservaRepo = {
      findByHorarioIds: jest.fn().mockResolvedValue([]),
      findById: jest.fn(),
      findByDeportistaHorarioSemana: jest.fn(),
      save: jest.fn(),
      delete: jest.fn().mockResolvedValue(undefined),
      deleteByHorarioId: jest.fn(),
    };
    deportistaRepo = {
      findById: jest.fn(),
      findByUsuarioId: jest.fn(),
      findByEntrenadorId: jest.fn(),
      findAll: jest.fn(),
      save: jest.fn(),
    };
    usuarioRepo = {
      findByEmail: jest.fn(),
      findById: jest.fn(),
      findByRol: jest.fn().mockResolvedValue([]),
      save: jest.fn(),
      findAll: jest.fn(),
    };
  });

  it('resolves availability for trainers, admins, and deportistas', async () => {
    const queries = new HorarioQueryService(
      horarioRepo,
      reservaRepo,
      deportistaRepo,
      usuarioRepo,
    );
    horarioRepo.findByEntrenadorId.mockResolvedValue([horario()]);

    await expect(
      queries.listarDisponibilidad({ id: 22, rol: 'PERSONAL_TRAINER' }),
    ).resolves.toMatchObject([{ entrenador_id: 22 }]);

    usuarioRepo.findByRol.mockResolvedValue([trainer(33)]);
    await expect(queries.listarDisponibilidad({ id: 1, rol: 'ADMIN' })).resolves.toMatchObject([
      { entrenador_id: 22 },
    ]);
    expect(horarioRepo.findByEntrenadorId).toHaveBeenLastCalledWith(33);

    deportistaRepo.findByUsuarioId.mockResolvedValue(perfil(10, 100, 44));
    await queries.listarDisponibilidad({ id: 100, rol: 'DEPORTISTA' });
    expect(horarioRepo.findByEntrenadorId).toHaveBeenLastCalledWith(44);

    deportistaRepo.findByUsuarioId.mockResolvedValue(null);
    await expect(
      queries.listarDisponibilidad({ id: 101, rol: 'DEPORTISTA' }),
    ).resolves.toEqual([]);

    usuarioRepo.findByRol.mockResolvedValue([]);
    await queries.listarDisponibilidad({ id: 1, rol: 'ADMIN' });
    expect(horarioRepo.findByEntrenadorId).toHaveBeenLastCalledWith(1);
  });

  it('returns only current and future reservations for each resolved trainer', async () => {
    const queries = new HorarioQueryService(
      horarioRepo,
      reservaRepo,
      deportistaRepo,
      usuarioRepo,
    );
    const monday = obtenerLunesDeSemana(new Date());
    const previousMonday = new Date(`${monday}T00:00:00`);
    previousMonday.setDate(previousMonday.getDate() - 7);
    const previousWeek = obtenerLunesDeSemana(previousMonday);
    const upcoming = new Date(`${monday}T00:00:00`);
    upcoming.setDate(upcoming.getDate() + 7);
    const nextWeek = obtenerLunesDeSemana(upcoming);
    horarioRepo.findByEntrenadorId.mockResolvedValue([horario()]);
    reservaRepo.findByHorarioIds.mockResolvedValue([
      ReservaTurno.crear({
        horarioId: 5,
        deportistaId: 10,
        deportistaNombre: 'Pasado',
        semanaInicio: previousWeek,
      }),
      reserva(),
      ReservaTurno.crear({
        horarioId: 5,
        deportistaId: 11,
        deportistaNombre: 'Próximo',
        semanaInicio: nextWeek,
      }),
    ]);

    const result = await queries.listarReservas({ id: 22, rol: 'PERSONAL_TRAINER' });

    expect(result).toHaveLength(2);
    expect(reservaRepo.findByHorarioIds).toHaveBeenCalledWith([5]);
  });

  it('rejects missing reservations, and authorizes admins, their trainer, and their deportista', async () => {
    const useCase = new CancelarTurnoUseCase(reservaRepo, horarioRepo, deportistaRepo);
    reservaRepo.findById.mockResolvedValue(null);
    await expect(
      useCase.execute(8, { id: 1, rol: 'ADMIN' }),
    ).rejects.toThrow(EntityNotFoundDomainException);

    reservaRepo.findById.mockResolvedValue(reserva());
    await expect(useCase.execute(8, { id: 1, rol: 'ADMIN' })).resolves.toEqual({
      deleted: true,
    });

    horarioRepo.findById.mockResolvedValue(horario());
    await expect(
      useCase.execute(8, { id: 22, rol: 'PERSONAL_TRAINER' }),
    ).resolves.toEqual({ deleted: true });

    horarioRepo.findById.mockResolvedValue(null);
    await expect(
      useCase.execute(8, { id: 22, rol: 'PERSONAL_TRAINER' }),
    ).rejects.toThrow(ForbiddenDomainException);
    horarioRepo.findById.mockResolvedValue(horario(5, 23));
    await expect(
      useCase.execute(8, { id: 22, rol: 'PERSONAL_TRAINER' }),
    ).rejects.toThrow(ForbiddenDomainException);

    deportistaRepo.findByUsuarioId.mockResolvedValue(null);
    await expect(
      useCase.execute(8, { id: 100, rol: 'DEPORTISTA' }),
    ).rejects.toThrow(ForbiddenDomainException);
    deportistaRepo.findByUsuarioId.mockResolvedValue(perfil(11, 100));
    await expect(
      useCase.execute(8, { id: 100, rol: 'DEPORTISTA' }),
    ).rejects.toThrow(ForbiddenDomainException);
    deportistaRepo.findByUsuarioId.mockResolvedValue(perfil());
    await expect(
      useCase.execute(8, { id: 100, rol: 'DEPORTISTA' }),
    ).resolves.toEqual({ deleted: true });
  });
});
