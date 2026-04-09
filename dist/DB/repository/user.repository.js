import { DatabaseRepository } from "./database.repository.js";
import { UserModel } from '../model/user.model.js';
export class UserRepository extends DatabaseRepository {
    constructor() {
        super(UserModel);
    }
}
