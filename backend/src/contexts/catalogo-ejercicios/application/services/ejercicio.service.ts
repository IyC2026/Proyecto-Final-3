import { Inject, Injectable } from '@nestjs/common';
import {
  BusinessRuleViolationException,
  ConflictDomainException,
  EntityNotFoundDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
import {
  CATEGORIA_EJERCICIO_REPOSITORY,
  CategoriaEjercicio,
  EJERCICIO_REPOSITORY,
  Ejercicio,
  ICategoriaEjercicioRepository,
  IEjercicioRepository,
} from '../../domain/ejercicio.domain';
import {
  CreateCategoriaEjercicioDto,
  CreateEjercicioDto,
  UpdateEjercicioDto,
} from '../dto/ejercicio.dto';

@Injectable()
export class EjercicioService {
  constructor(
    @Inject(EJERCICIO_REPOSITORY)
    private readonly ejercicioRepo: IEjercicioRepository,
    @Inject(CATEGORIA_EJERCICIO_REPOSITORY)
    private readonly categoriaRepo: ICategoriaEjercicioRepository,
  ) {}

  async listarCategorias(incluirInactivas = false) {
    const lista = await this.categoriaRepo.findAll(incluirInactivas);
    return lista.map((c) => ({ id: c.id, nombre: c.nombre, activo: c.activo }));
  }

  async crearCategoria(dto: CreateCategoriaEjercicioDto) {
    const nueva = CategoriaEjercicio.crear({ nombre: dto.nombre });
    const existente = await this.categoriaRepo.findByNombre(nueva.nombre);
    if (existente) {
      if (existente.activo) {
        throw new ConflictDomainException(`Ya existe la categoría "${existente.nombre}".`);
      }
      existente.reactivar();
      const reactivada = await this.categoriaRepo.save(existente);
      return { id: reactivada.id, nombre: reactivada.nombre, activo: reactivada.activo };
    }
    const guardada = await this.categoriaRepo.save(nueva);
    return { id: guardada.id, nombre: guardada.nombre, activo: guardada.activo };
  }

  async eliminarCategoria(id: number) {
    const categoria = await this.categoriaRepo.findById(id);
    if (!categoria) {
      throw new EntityNotFoundDomainException('La categoría no existe.');
    }
    categoria.desactivar();
    const guardada = await this.categoriaRepo.save(categoria);
    return { id: guardada.id, nombre: guardada.nombre, activo: guardada.activo };
  }

  async reactivarCategoria(id: number) {
    const categoria = await this.categoriaRepo.findById(id);
    if (!categoria) {
      throw new EntityNotFoundDomainException('La categoría no existe.');
    }
    categoria.reactivar();
    const guardada = await this.categoriaRepo.save(categoria);
    return { id: guardada.id, nombre: guardada.nombre, activo: guardada.activo };
  }

  async listar(incluirInactivos = false) {
    const lista = await this.ejercicioRepo.findAll(incluirInactivos);
    return lista.map((e) => this.toSnakeCase(e));
  }

  async obtener(id: number) {
    const found = await this.ejercicioRepo.findById(id);
    if (!found) {
      throw new EntityNotFoundDomainException('El ejercicio no existe en el catálogo.');
    }
    return this.toSnakeCase(found);
  }

  async crear(dto: CreateEjercicioDto) {
    const categoria = await this.validarCategoriaActiva(dto.grupo_muscular);
    const ejercicio = Ejercicio.crear({
      nombre: dto.nombre,
      descripcion: dto.descripcion,
      grupoMuscular: categoria.nombre,
    });
    const guardado = await this.ejercicioRepo.save(ejercicio);
    return this.toSnakeCase(guardado);
  }

  async actualizar(id: number, dto: UpdateEjercicioDto) {
    const found = await this.ejercicioRepo.findById(id);
    if (!found) {
      throw new EntityNotFoundDomainException('El ejercicio no existe en el catálogo.');
    }
    let grupoCanonico: string | undefined;
    if (dto.grupo_muscular !== undefined) {
      const cat = await this.validarCategoriaActiva(dto.grupo_muscular);
      grupoCanonico = cat.nombre;
    }
    found.actualizar({
      nombre: dto.nombre,
      descripcion: dto.descripcion,
      grupoMuscular: grupoCanonico,
    });
    const guardado = await this.ejercicioRepo.save(found);
    return this.toSnakeCase(guardado);
  }

  async eliminar(id: number) {
    const found = await this.ejercicioRepo.findById(id);
    if (!found) {
      throw new EntityNotFoundDomainException('El ejercicio no existe en el catálogo.');
    }
    found.desactivar();
    const guardado = await this.ejercicioRepo.save(found);
    return this.toSnakeCase(guardado);
  }

  async reactivar(id: number) {
    const found = await this.ejercicioRepo.findById(id);
    if (!found) {
      throw new EntityNotFoundDomainException('El ejercicio no existe en el catálogo.');
    }
    found.reactivar();
    const guardado = await this.ejercicioRepo.save(found);
    return this.toSnakeCase(guardado);
  }

  private async validarCategoriaActiva(nombreCategoria: string): Promise<CategoriaEjercicio> {
    const limpio = nombreCategoria?.trim();
    if (!limpio) {
      throw new BusinessRuleViolationException('Debe seleccionar una categoría válida.');
    }
    const categoria = await this.categoriaRepo.findByNombre(limpio);
    if (!categoria || !categoria.activo) {
      throw new BusinessRuleViolationException(
        `La categoría "${limpio}" no existe o está eliminada. Seleccioná una activa del desplegable.`,
      );
    }
    return categoria;
  }

  private toSnakeCase(e: Ejercicio) {
    return {
      id: e.id,
      nombre: e.nombre,
      descripcion: e.descripcion,
      grupo_muscular: e.grupoMuscular,
      activo: e.activo,
    };
  }
}
