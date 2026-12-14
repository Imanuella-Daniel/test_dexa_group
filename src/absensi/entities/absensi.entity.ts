import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
} from 'typeorm';

export enum StatusAbsensi {
    TEPAT_WAKTU = 'TEPAT_WAKTU',
    TERLAMBAT = 'TERLAMBAT',
}

@Entity('absensi')
export class Absensi {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'int' })
    id_karyawan: number;

    @Column({ type: 'varchar', length: 20 })
    nip_karyawan: string;

    @Column({ type: 'varchar', length: 100 })
    nama_karyawan: string;

    @Column({ type: 'varchar', length: 50 })
    departemen: string;

    @Column({ type: 'date' })
    tanggal_absen: string;

    @Column({ type: 'datetime' })
    jam_masuk: Date;

    @Column({ type: 'datetime', nullable: true })
    jam_pulang: Date | null;

    @Column({ type: 'varchar', length: 255 })
    nama_foto: string;

    @Column({ type: 'text', nullable: true })
    catatan: string | null;

    @Column({
        type: 'enum',
        enum: StatusAbsensi,
        default: StatusAbsensi.TEPAT_WAKTU,
    })
    status: StatusAbsensi;

    @CreateDateColumn()
    dibuat_pada: Date;

    @UpdateDateColumn()
    diubah_pada: Date;
}