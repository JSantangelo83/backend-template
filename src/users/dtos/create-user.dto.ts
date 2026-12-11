import { createZodDto } from "../../shared/zod/create-zod-dto.js";
import { createUserSchema } from "../user.js";

export class CreateUserDto extends createZodDto(createUserSchema) {}