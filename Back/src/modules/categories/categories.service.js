import { NotFoundError, ConflictError } from '../../utils/errors.js';
import { buildPagination } from '../../utils/pagination.js';
import { categoriesRepository } from './categories.repository.js';

export const categoriesService = {
  /**
   * Return a paginated list of categories.
   * @param {{ page?: number, limit?: number, search?: string }} query
   * @param {object} currentUser
   * @returns {Promise<{ data: object[], meta: object }>}
   */
  list: async (query, currentUser) => {
    const { page = 1, limit = 20, search = '' } = query;
    const pagination = buildPagination(page, limit);
    const { rows, count } = await categoriesRepository.findAll({ ...pagination, search });
    return {
      data: rows,
      meta: {
        page: Number(page),
        limit: Number(limit),
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    };
  },

  /**
   * Return a single category by ID.
   * @param {string} id
   * @param {object} currentUser
   * @returns {Promise<object>}
   */
  getById: async (id, currentUser) => {
    const category = await categoriesRepository.findById(id);
    if (!category) throw new NotFoundError('Category not found');
    return category;
  },

  /**
   * Create a new category, enforcing name uniqueness.
   * @param {{ name: string, description?: string }} data
   * @param {object} currentUser
   * @returns {Promise<object>}
   */
  create: async (data, currentUser) => {
    const existing = await categoriesRepository.findByName(data.name);
    if (existing) throw new ConflictError(`Category with name '${data.name}' already exists`);
    return categoriesRepository.create({ ...data, createdById: currentUser.sub });
  },

  /**
   * Update an existing category by ID.
   * @param {string} id
   * @param {{ name?: string, description?: string }} data
   * @param {object} currentUser
   * @returns {Promise<object>}
   */
  update: async (id, data, currentUser) => {
    const category = await categoriesRepository.findById(id);
    if (!category) throw new NotFoundError('Category not found');

    if (data.name && data.name !== category.name) {
      const nameConflict = await categoriesRepository.findByName(data.name);
      if (nameConflict) throw new ConflictError(`Category with name '${data.name}' already exists`);
    }

    return categoriesRepository.update(id, data);
  },

  /**
   * Delete a category by ID, blocking deletion if products are assigned.
   * @param {string} id
   * @param {object} currentUser
   * @returns {Promise<void>}
   */
  remove: async (id, currentUser) => {
    const category = await categoriesRepository.findById(id);
    if (!category) throw new NotFoundError('Category not found');

    const linked = await categoriesRepository.hasProducts(id);
    if (linked) throw new ConflictError('Cannot delete category with assigned products');

    await categoriesRepository.delete(id);
  },
};
