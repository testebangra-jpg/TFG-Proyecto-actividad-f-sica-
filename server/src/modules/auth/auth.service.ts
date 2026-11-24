import crypto from 'node:crypto';
import { Injectable, UnauthorizedException } from '@nestjs/common';

import { secret } from '@/constants/env';
import { DatabaseService } from '../database/database.service';
import { Usuario } from '../database/types';

const TOKEN_TTL_MS = 12 * 3600 * 1000;

// Autenticación de DEMO. Sustituye al flujo OIDC (código + PKCE) contra Keycloak (RNF-02, pendiente):
// la API solo depende de req.user, así que cambiar el proveedor no toca el resto.
@Injectable()
export class AuthService {
  private readonly secret = secret('ARAFIT_TOKEN_SECRET', 'arafit-dev-secret');

  constructor(private readonly db: DatabaseService) {}

  private sign(body: string): string {
    return crypto.createHmac('sha256', this.secret).update(body).digest('base64url');
  }

  issueToken(idU: number): string {
    const body = Buffer.from(JSON.stringify({ idU, exp: Date.now() + TOKEN_TTL_MS })).toString('base64url');
    return `${body}.${this.sign(body)}`;
  }

  private readToken(token?: string): { idU: number } | null {
    const [body, signature] = (token ?? '').split('.');
    if (!body || !signature) return null;
    const expected = Buffer.from(this.sign(body));
    const given = Buffer.from(signature);
    if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return null;
    try {
      const payload = JSON.parse(Buffer.from(body, 'base64url').toString());
      return payload.exp > Date.now() ? payload : null;
    } catch {
      return null;
    }
  }

  authenticate(token?: string): Usuario {
    const payload = this.readToken(token);
    const user = payload && this.db.get<Usuario>('SELECT * FROM Usuario WHERE IdU = ? AND FechaBaja IS NULL', payload.idU);
    if (!user) throw new UnauthorizedException({ error: 'No autenticado' });
    return user;
  }

  findActiveByEmail(correo: string): Usuario | undefined {
    return this.db.get<Usuario>('SELECT * FROM Usuario WHERE Correo = ? AND FechaBaja IS NULL', correo.toLowerCase());
  }

  demoUsers() {
    return this.db.all('SELECT Correo, Nombre, Perfil FROM Usuario WHERE FechaBaja IS NULL ORDER BY IdU');
  }

  toPublic(u: Usuario) {
    return { id: u.IdU, nombre: u.Nombre, correo: u.Correo, perfil: u.Perfil, idC: u.IdC, idPA: u.IdPA };
  }
}
