import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('karyawan')
export class Karyawan {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 20, unique: true })
  nip: string;

  @Column({ type: 'varchar', length: 100 })
  nama: string;

  @Column({ type: 'varchar', length: 100 })
  departemen: string;

  @Column({ type: 'varchar', length: 100 })
  jabatan: string;

  @Column({ type: 'boolean', default: true })
  status_aktif: boolean;

  @CreateDateColumn()
  dibuat_pada: Date;

  @UpdateDateColumn()
  diubah_pada: Date;
}
