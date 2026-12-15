import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserRoles1797298139677 implements MigrationInterface {
  name = 'AddUserRoles1797298139677';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD "roles" text array NOT NULL DEFAULT '{}'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "roles"`);
  }
}
