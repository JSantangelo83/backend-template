---
to: src/<%= kebabPlural %>/<%= kebabPlural %>.controller.ts
---
import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { Can } from '@nestjs/authorization';
import { ApiParam } from '@nestjs/swagger';
import { Create<%= Pascal %>Dto } from './dtos/create-<%= kebab %>.dto.js';
import { Update<%= Pascal %>Dto } from './dtos/update-<%= kebab %>.dto.js';
import { <%= Pascal %>IdParamsDto } from './dtos/<%= kebab %>-id-params.dto.js';
import { <%= PascalPlural %>Policy } from './<%= kebabPlural %>.policy.js';
import { <%= PascalPlural %>Service } from './<%= kebabPlural %>.service.js';

@Controller('<%= kebabPlural %>')
export class <%= PascalPlural %>Controller {
  constructor(private <%= camelPlural %>Service: <%= PascalPlural %>Service) {}

  @Post()
  @Can(<%= PascalPlural %>Policy, 'create')
  create(@Body() body: Create<%= Pascal %>Dto) {
    return this.<%= camelPlural %>Service.create(body);
  }

  @Get()
  @Can(<%= PascalPlural %>Policy, 'list')
  findAll() {
    return this.<%= camelPlural %>Service.findAll();
  }

  @Get(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  @Can(<%= PascalPlural %>Policy, 'view')
  findOne(@Param() { id }: <%= Pascal %>IdParamsDto) {
    return this.<%= camelPlural %>Service.findOne(id);
  }

  @Patch(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  @Can(<%= PascalPlural %>Policy, 'update')
  update(@Param() { id }: <%= Pascal %>IdParamsDto, @Body() body: Update<%= Pascal %>Dto) {
    return this.<%= camelPlural %>Service.update(id, body);
  }

  @Delete(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  @Can(<%= PascalPlural %>Policy, 'remove')
  remove(@Param() { id }: <%= Pascal %>IdParamsDto) {
    return this.<%= camelPlural %>Service.remove(id);
  }
}
