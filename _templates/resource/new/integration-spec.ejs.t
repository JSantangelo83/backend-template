---
to: src/<%= kebabPlural %>/<%= kebabPlural %>.integration.spec.ts
---
import { randomUUID } from 'node:crypto';
import { NotFoundException } from '@nestjs/common';
import { integrationTestSetup } from '../../test/integration/integration.setup.js';
import { <%= PascalPlural %>Controller } from './<%= kebabPlural %>.controller.js';

describe('<%= PascalPlural %> (integration)', () => {
  const t = integrationTestSetup();
  const controller = () => t.get(<%= PascalPlural %>Controller);

  const new<%= Pascal %> = { name: 'Test <%= label %>' };

  describe('create', () => {
    it('creates a <%= label %>', async () => {
      const <%= camel %> = await controller().create(new<%= Pascal %>);

      expect(<%= camel %>.id).toBeDefined();
      expect(<%= camel %>.name).toBe(new<%= Pascal %>.name);
    });
  });

  describe('findAll', () => {
    it('returns all <%= label %>s', async () => {
      await controller().create(new<%= Pascal %>);
      await controller().create({ name: 'Another <%= label %>' });

      const all = await controller().findAll();

      expect(all.map((item) => item.name)).toEqual(
        expect.arrayContaining([new<%= Pascal %>.name, 'Another <%= label %>']),
      );
    });
  });

  describe('findOne', () => {
    it('returns the <%= label %>', async () => {
      const created = await controller().create(new<%= Pascal %>);

      const <%= camel %> = await controller().findOne({ id: created.id });

      expect(<%= camel %>.name).toBe(new<%= Pascal %>.name);
    });

    it('throws when the <%= label %> does not exist', async () => {
      await expect(controller().findOne({ id: randomUUID() })).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('updates the <%= label %>', async () => {
      const created = await controller().create(new<%= Pascal %>);

      const updated = await controller().update({ id: created.id }, { name: 'Updated' });

      expect(updated.name).toBe('Updated');
    });

    it('throws when the <%= label %> does not exist', async () => {
      await expect(controller().update({ id: randomUUID() }, { name: 'x' })).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('removes the <%= label %>', async () => {
      const created = await controller().create(new<%= Pascal %>);

      await controller().remove({ id: created.id });

      await expect(controller().findOne({ id: created.id })).rejects.toThrow(NotFoundException);
    });

    it('throws when the <%= label %> does not exist', async () => {
      await expect(controller().remove({ id: randomUUID() })).rejects.toThrow(NotFoundException);
    });
  });
});
