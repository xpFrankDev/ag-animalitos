import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * El código visible de agencia se retiró: el identificador es el UUID (`pk_agencia`)
 * y el acceso se hace con el usuario de la taquilla, así que el código no tenía uso.
 * La reversión lo recrea como columna opcional, ya que no hay datos que recuperar.
 */
export class EliminarCodigoAgencia1710000011000 implements MigrationInterface {
  name = 'EliminarCodigoAgencia1710000011000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE agencias DROP COLUMN codigo_agencia');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE agencias ADD COLUMN codigo_agencia varchar(20) NULL AFTER pk_agencia, ADD UNIQUE KEY uq_agencias_codigo (codigo_agencia)',
    );
  }
}
