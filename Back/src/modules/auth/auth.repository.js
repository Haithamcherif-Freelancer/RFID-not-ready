import { usersRepository } from '../users/users.repository.js';

export const authRepository = {
  findByEmail: async (email) => {
    return usersRepository.findByEmail(email);
  },

  updatePassword: async (userId, hashedPassword) => {
    return usersRepository.update(userId, { password: hashedPassword });
  },

  findById: async (id) => {
    return usersRepository.findById(id);
  },
};
