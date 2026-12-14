import { BusinessRuleViolationException } from '../../../shared/domain/exceptions/domain.exception';
import { RolUsuario } from '../../../shared/domain/rol-usuario';
import { Usuario } from './usuario.domain';

describe('Usuario', () => {
  const crearUsuario = () =>
    Usuario.crear({
      id: 4,
      nombre: '  Ana  ',
      email: ' ANA@EXAMPLE.COM ',
      passwordHash: 'hash',
      rol: 'PERSONAL_TRAINER',
    });

  it('normalizes identity fields and applies defaults', () => {
    const usuario = crearUsuario();

    expect(usuario.nombre).toBe('Ana');
    expect(usuario.email).toBe('ana@example.com');
    expect(usuario.activo).toBe(true);
    expect(usuario.id).toBe(4);
  });

  it('rejects invalid names, emails, and roles', () => {
    expect(() =>
      Usuario.crear({
        nombre: ' ',
        email: 'ana@example.com',
        passwordHash: 'hash',
        rol: 'PERSONAL_TRAINER',
      }),
    ).toThrow(BusinessRuleViolationException);
    expect(() =>
      Usuario.crear({
        nombre: 'Ana',
        email: 'not-an-email',
        passwordHash: 'hash',
        rol: 'PERSONAL_TRAINER',
      }),
    ).toThrow(BusinessRuleViolationException);
    expect(() =>
      Usuario.crear({
        nombre: 'Ana',
        email: 'ana@example.com',
        passwordHash: 'hash',
        rol: 'INVALID' as RolUsuario,
      }),
    ).toThrow(BusinessRuleViolationException);
  });

  it('updates only supplied fields and validates each supplied value', () => {
    const usuario = crearUsuario();

    usuario.actualizarDatos();
    usuario.actualizarDatos('  Ana María  ');
    usuario.actualizarDatos(undefined, ' NUEVO@EXAMPLE.COM ');

    expect(usuario.nombre).toBe('Ana María');
    expect(usuario.email).toBe('nuevo@example.com');
    expect(() => usuario.actualizarDatos(' ')).toThrow(BusinessRuleViolationException);
    expect(() => usuario.actualizarDatos(undefined, 'bad-email')).toThrow(
      BusinessRuleViolationException,
    );
  });

  it('rejects an empty password and accepts a non-empty hash', () => {
    const usuario = crearUsuario();

    expect(() => usuario.cambiarPassword('')).toThrow(BusinessRuleViolationException);
    usuario.cambiarPassword('new-hash');
    expect(usuario.passwordHash).toBe('new-hash');
  });
});
