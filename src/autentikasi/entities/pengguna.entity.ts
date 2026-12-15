import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum PeranPengguna {
  KARYAWAN = 'KARYAWAN',
  ADMIN_HRD = 'ADMIN_HRD',
}

@Entity('pengguna')
export class Pengguna {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', unique: true })
  id_karyawan: number;

  @Column({ type: 'varchar', length: 100, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 255, select: false })
  kata_sandi: string;

  @Column({
    type: 'simple-enum',
    enum: PeranPengguna,
    default: PeranPengguna.KARYAWAN,
  })
  peran: PeranPengguna;

  @Column({ type: 'boolean', default: true })
  status_aktif: boolean;

  @Column({ type: 'datetime', nullable: true })
  terakhir_login: Date | null;

  @CreateDateColumn()
  dibuat_pada: Date;

  @UpdateDateColumn()
  diubah_pada: Date;
}
