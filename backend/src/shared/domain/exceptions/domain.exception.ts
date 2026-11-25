/**
 * Excepciones puras de dominio (sin dependencia de HTTP ni de NestJS).
 * La capa de infraestructura se encarga de traducirlas a códigos HTTP.
 */
export abstract class DomainException extends Error {
  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
  }
}

export class BusinessRuleViolationException extends DomainException {}

export class EntityNotFoundDomainException extends DomainException {}

export class ForbiddenDomainException extends DomainException {}

export class ConflictDomainException extends DomainException {}
