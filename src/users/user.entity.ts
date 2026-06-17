import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';
import { Inscription } from '../inscriptions/inscription.entity';

export enum UserRole {
  ADMIN = 'admin',
  PARTICIPANT = 'participant',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.PARTICIPANT })
  role: UserRole;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => Inscription, (inscription) => inscription.user)
  inscriptions: Inscription[];
}
