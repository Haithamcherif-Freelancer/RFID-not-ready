import { warehousesRepository } from './warehouses.repository.js';
import { NotFoundError, ConflictError } from '../../utils/errors.js';
import { buildPagination, buildMeta } from '../../utils/pagination.js';

export const warehousesService = {
  list: async (query, currentUser) => {
    const { page = 1, limit = 20, search = '', isActive } = query;
    const pagination = buildPagination(page, limit);
    const { rows, count } = await warehousesRepository.findAll({
      ...pagination,
      search,
      isActive: isActive !== undefined ? isActive === 'true' || isActive === true : undefined,
    });
    return {
      data: rows,
      meta: buildMeta(pagination.page, pagination.limit, count),
    };
  },

  getById: async (id, currentUser) => {
    const warehouse = await warehousesRepository.findById(id);
    if (!warehouse) {
      throw new NotFoundError('Warehouse not found');
    }
    return warehouse;
  },

  create: async (data, currentUser) => {
    return warehousesRepository.create({
      ...data,
      createdById: currentUser.sub,
    });
  },

  update: async (id, data, currentUser) => {
    const warehouse = await warehousesRepository.findById(id);
    if (!warehouse) {
      throw new NotFoundError('Warehouse not found');
    }
    return warehousesRepository.update(id, data);
  },

  remove: async (id, currentUser) => {
    const warehouse = await warehousesRepository.findById(id);
    if (!warehouse) {
      throw new NotFoundError('Warehouse not found');
    }
    await warehousesRepository.softDelete(id);
  },

  getZones: async (warehouseId, query, currentUser) => {
    const warehouse = await warehousesRepository.findById(warehouseId);
    if (!warehouse) {
      throw new NotFoundError('Warehouse not found');
    }
    const { page = 1, limit = 50 } = query;
    const pagination = buildPagination(page, limit);
    const { rows, count } = await warehousesRepository.findZonesByWarehouse(warehouseId, pagination);
    return {
      data: rows,
      meta: buildMeta(pagination.page, pagination.limit, count),
    };
  },

  createZone: async (warehouseId, data, currentUser) => {
    const warehouse = await warehousesRepository.findById(warehouseId);
    if (!warehouse) {
      throw new NotFoundError('Warehouse not found');
    }

    const existingCode = await warehousesRepository.findZoneByCode(warehouseId, data.code);
    if (existingCode) {
      throw new ConflictError(`Zone with code '${data.code}' already exists in this warehouse`);
    }

    return warehousesRepository.createZone({
      ...data,
      warehouseId,
    });
  },

  getLocations: async (warehouseId, query, currentUser) => {
    const warehouse = await warehousesRepository.findById(warehouseId);
    if (!warehouse) {
      throw new NotFoundError('Warehouse not found');
    }
    const { page = 1, limit = 50 } = query;
    const pagination = buildPagination(page, limit);
    const { rows, count } = await warehousesRepository.findLocationsByWarehouse(warehouseId, pagination);
    return {
      data: rows,
      meta: buildMeta(pagination.page, pagination.limit, count),
    };
  },

  createLocation: async (data, currentUser) => {
    const zone = await warehousesRepository.findZoneById(data.zoneId);
    if (!zone) {
      throw new NotFoundError('Zone not found');
    }

    const existingLoc = await warehousesRepository.findLocationByCode(data.code);
    if (existingLoc) {
      throw new ConflictError(`Location with code '${data.code}' already exists`);
    }

    return warehousesRepository.createLocation(data);
  },
};
