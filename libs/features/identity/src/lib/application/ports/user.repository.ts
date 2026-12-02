import type { Repository } from '@lms/shared-kernel';


import type { Email, User } from '../../domain';

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

export interface UserRepository extends Repository<User> {
  findByEmail(email: Email): Promise<User | null>;
}
