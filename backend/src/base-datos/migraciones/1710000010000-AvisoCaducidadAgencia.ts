import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Aviso de caducidad impreso al final de la tirilla, configurable por agencia.
 * Activo por defecto: el ticket indica que caduca en 3 días.
 */
export class AvisoCaducidadAgencia1710000010000 implements MigrationInterface {
  name = 'AvisoCaducidadAgencia1710000010000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE agencias ADD COLUMN aviso_caducidad tinyint NOT NULL DEFAULT 1 AFTER salto_linea');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE agencias DROP COLUMN aviso_caducidad');
  }
}
