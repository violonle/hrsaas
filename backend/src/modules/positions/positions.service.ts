import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class PositionsService {
  constructor(private readonly prisma: PrismaService) {}

  // ──────────────── OrgPosition ────────────────

  async findAllPositions() {
    return this.prisma.orgPosition.findMany({
      where: { deleted: 0 },
      include: { level: true },
    });
  }

  async createPosition(dto: {
    positionName: string;
    positionCode: string;
    description?: string;
    requirement?: string;
    levelId?: string;
    status?: number;
  }) {
    return this.prisma.orgPosition.create({ data: dto });
  }

  async updatePosition(
    id: string,
    dto: {
      positionName?: string;
      positionCode?: string;
      description?: string;
      requirement?: string;
      levelId?: string;
      status?: number;
    },
  ) {
    return this.prisma.orgPosition.update({ where: { id }, data: dto });
  }

  async deletePosition(id: string) {
    return this.prisma.orgPosition.update({
      where: { id },
      data: { deleted: 1 },
    });
  }

  // ──────────────── OrgJobLevel ────────────────

  async findAllLevels() {
    return this.prisma.orgJobLevel.findMany({
      where: { deleted: 0 },
    });
  }

  async createLevel(dto: {
    levelName: string;
    levelCode: string;
    description?: string;
    sort?: number;
  }) {
    return this.prisma.orgJobLevel.create({ data: dto });
  }

  async updateLevel(
    id: string,
    dto: {
      levelName?: string;
      levelCode?: string;
      description?: string;
      sort?: number;
    },
  ) {
    return this.prisma.orgJobLevel.update({ where: { id }, data: dto });
  }

  async deleteLevel(id: string) {
    return this.prisma.orgJobLevel.update({
      where: { id },
      data: { deleted: 1 },
    });
  }
}
