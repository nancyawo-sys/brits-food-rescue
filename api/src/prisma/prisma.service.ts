import 'dotenv/config';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit() {
    const attempts = 5;
    for (let i = 1; i <= attempts; i++) {
      try {
        await this.$connect();
        return;
      } catch (error) {
        if (i === attempts) {
          throw error;
        }
        this.logger.warn(
          `Database not reachable (attempt ${i} of ${attempts}), retrying...`,
        );
        await new Promise((resolve) => setTimeout(resolve, 3000));
      }
    }
  }
}