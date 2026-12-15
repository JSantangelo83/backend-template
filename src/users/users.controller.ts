import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { Can } from '@nestjs/authorization';
import { ApiParam } from '@nestjs/swagger';
import { AssignRolesDto } from './dtos/assign-roles.dto.js';
import { CreateUserDto } from './dtos/create-user.dto.js';
import { UpdateUserDto } from './dtos/update-user.dto.js';
import { UserIdParamsDto } from './dtos/user-id-params.dto.js';
import { UsersPolicy } from './users.policy.js';
import { UsersService } from './users.service.js';
import { param } from '../shared/authorization/param.js';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Post()
  @Can(UsersPolicy, 'create')
  create(@Body() body: CreateUserDto) {
    return this.usersService.create(body);
  }

  @Get()
  @Can(UsersPolicy, 'list')
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  @Can(UsersPolicy, 'view', param('id'))
  findOne(@Param() { id }: UserIdParamsDto) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  @Can(UsersPolicy, 'update', param('id'))
  update(@Param() { id }: UserIdParamsDto, @Body() body: UpdateUserDto) {
    return this.usersService.update(id, body);
  }

  @Delete(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  @Can(UsersPolicy, 'remove')
  remove(@Param() { id }: UserIdParamsDto) {
    return this.usersService.remove(id);
  }

  @Put(':id/roles')
  @ApiParam({ name: 'id', format: 'uuid' })
  @Can(UsersPolicy, 'assignRoles')
  assignRoles(@Param() { id }: UserIdParamsDto, @Body() body: AssignRolesDto) {
    return this.usersService.assignRoles(id, body.roles);
  }
}
