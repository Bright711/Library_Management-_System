import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor(config: ConfigService) {
    const connectionString = config.get<string>(
      'DATABASE_URL',
      'postgres://library:library@localhost:5432/library',
    );
    const ssl =
      config.get('DATABASE_SSL') === 'true'
        ? { rejectUnauthorized: true }
        : undefined;
    super({
      adapter: new PrismaPg({ connectionString, ssl }),
    });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
