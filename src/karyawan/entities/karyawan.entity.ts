import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum PeranKaryawan {
  KARYAWAN = 'KARYAWAN',
  ADMIN_HRD = 'ADMIN_HRD',
}

@Entity('karyawan')
export class Karyawan {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 20, unique: true })
  nip: string;

  @Column({ type: 'varchar', length: 100 })
  nama: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 255, select: false })
  password: string;

  @Column({ type: 'varchar', length: 50 })
  departemen: string;

  @Column({ type: 'varchar', length: 50 })
  jabatan: string;

  @Column({
    type: 'simple-enum',
    enum: PeranKaryawan,
    default: PeranKaryawan.KARYAWAN,
  })
  peran: PeranKaryawan;

  @Column({ type: 'boolean', default: true })
  status_aktif: boolean;

  @CreateDateColumn()
  dibuat_pada: Date;

  @UpdateDateColumn()
  diubah_pada: Date;
}
