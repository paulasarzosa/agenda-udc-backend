import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Inscription } from './inscription.entity';
import { EventsService } from '../events/events.service';

@Injectable()
export class InscriptionsService {
  constructor(
    @InjectRepository(Inscription)
    private inscriptionsRepository: Repository<Inscription>,
    private eventsService: EventsService,
  ) {}

  async inscribe(userId: string, eventId: string): Promise<Inscription> {
    const event = await this.eventsService.findOne(eventId);

    const existing = await this.inscriptionsRepository.findOne({
      where: {
        user: { id: userId },
        event: { id: eventId },
      },
      relations: {
        event: true,
        user: true,
      },
    });

    if (existing?.isActive) {
      throw new BadRequestException('Ya estás inscrito en este evento');
    }

    const count = await this.inscriptionsRepository.count({
      where: {
        event: { id: eventId },
        isActive: true,
      },
    });

    if (count >= event.capacity) {
      throw new BadRequestException('No hay cupos disponibles');
    }

    if (existing && !existing.isActive) {
      existing.isActive = true;
      return this.inscriptionsRepository.save(existing);
    }

    const inscription = this.inscriptionsRepository.create({
      user: { id: userId },
      event: { id: eventId },
      isActive: true,
    });

    return this.inscriptionsRepository.save(inscription);
  }

  async cancel(userId: string, eventId: string): Promise<void> {
    const inscription = await this.inscriptionsRepository.findOne({
      where: {
        user: { id: userId },
        event: { id: eventId },
        isActive: true,
      },
    });

    if (!inscription) {
      throw new NotFoundException('Inscripción no encontrada');
    }

    await this.inscriptionsRepository.update(inscription.id, {
      isActive: false,
    });
  }

  async findByUser(userId: string): Promise<Inscription[]> {
    return this.inscriptionsRepository.find({
      where: {
        user: { id: userId },
        isActive: true,
      },
      relations: {
        event: true,
      },
    });
  }

  async findHistoryByUser(userId: string): Promise<Inscription[]> {
    return this.inscriptionsRepository.find({
      where: {
        user: { id: userId },
        isActive: true,
      },
      relations: {
        event: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }
}