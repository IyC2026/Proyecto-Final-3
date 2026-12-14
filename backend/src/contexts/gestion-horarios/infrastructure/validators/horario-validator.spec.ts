import {
  BusinessRuleViolationException,
  EntityNotFoundDomainException,
  ForbiddenDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
import {
  HorarioTrabajo,
  IHorarioRepository,
  IReservaTurnoRepository,
  ReservaTurno,
} from '../../domain/horario.domain';
import { HorarioValidator } from './horario.validator';

describe('HorarioValidator', () => {
  let horarioRepo: jest.Mocked<IHorarioRepository>;
  let reservaRepo: jest.Mocked<IReservaTurnoRepository>;
  let validator: HorarioValidator;

  const horario = () =>
    HorarioTrabajo.crear({
      id: 5,
      entrenadorId: 22,
      diaSemana: 'lunes',
      horaInicio: '09:00',
      horaFin: '10:00',
    });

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
      save: jest.fn(),
      delete: jest.fn(),
      deleteByHorarioId: jest.fn(),
    };
    validator = new HorarioValidator(horarioRepo, reservaRepo);
  });

  it('requires an existing schedule', async () => {
    horarioRepo.findById.mockResolvedValue(null);
    await expect(validator.validarHorarioExiste(5)).rejects.toThrow(
      EntityNotFoundDomainException,
    );

    horarioRepo.findById.mockResolvedValue(horario());
    await expect(validator.validarHorarioExiste(5)).resolves.toMatchObject({ id: 5 });
  });

  it('allows the owner and admins, rejecting other trainers', () => {
    expect(() =>
      validator.validarHorarioPerteneceAEntrenador(horario(), 22, 'PERSONAL_TRAINER'),
    ).not.toThrow();
    expect(() =>
      validator.validarHorarioPerteneceAEntrenador(horario(), 23, 'ADMIN'),
    ).not.toThrow();
    expect(() =>
      validator.validarHorarioPerteneceAEntrenador(horario(), 23, 'PERSONAL_TRAINER'),
    ).toThrow(ForbiddenDomainException);
  });

  it('rejects duplicate reservations while allowing a new one', async () => {
    await expect(
      validator.validarReservaNoDuplicada(10, 5, '2026-12-14'),
    ).resolves.toBeUndefined();
    reservaRepo.findByDeportistaHorarioSemana.mockResolvedValue(
      ReservaTurno.crear({
        horarioId: 5,
        deportistaId: 10,
        deportistaNombre: 'Deportista',
        semanaInicio: '2026-12-14',
      }),
    );
    await expect(
      validator.validarReservaNoDuplicada(10, 5, '2026-12-14'),
    ).rejects.toThrow(BusinessRuleViolationException);
  });
});
