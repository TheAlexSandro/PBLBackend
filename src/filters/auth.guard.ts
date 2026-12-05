import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { and, eq, gt } from 'drizzle-orm';
import { DB } from '../database/database.provider';
import type { Database } from '../database/database.provider';
import { session } from '../database/drizzle/schema';
import { Utils } from '../utils/Utils';

@Injectable()
export class AuthGuard implements CanActivate {
  private readonly logger = new Logger(AuthGuard.name);

  constructor(@Inject(DB) private readonly db: Database) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>();
    const sessionId = Utils.getCookie(req, String(process.env['COOKIE_KEY']));

    if (!sessionId) this.reject();

    try {
      const rows = await this.db
        .select({ id: session.id })
        .from(session)
        .where(
          and(
            eq(session.id, sessionId!),
            gt(session.expiredAt, new Date().toISOString()),
            eq(session.key, String(process.env['COOKIE_KEY'])),
          ),
        )
        .limit(1);

      if (!rows.length) this.reject();
      return true;
    } catch (err) {
      if (err instanceof UnauthorizedException) throw err;
      this.logger.error(err instanceof Error ? err.message : String(err));
      this.reject();
    }
  }

  private reject(): never {
    throw new UnauthorizedException({
      status: false,
      message: 'Belum login atau sesi sudah berakhir',
      code: 'UNAUTHORIZED',
    });
  }
}
