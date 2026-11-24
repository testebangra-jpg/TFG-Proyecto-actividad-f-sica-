import crypto from 'node:crypto';
import { edadExacta } from '@arafit/motor';
import { Injectable } from '@nestjs/common';

import { secret } from '@/constants/env';
import { DatabaseService } from '../database/database.service';

export interface PersonaInput {
  nif?: string | null;
  nombre: string;
  apellido1?: string | null;
  apellido2?: string | null;
  fechaNac: string;
}

export interface PersonaDatos {
  idI: number;
  nif: string | null;
  nombre: string | null;
  apellido1: string | null;
  apellido2: string | null;
  fechaNac: string | null;
  sexo: string;
  genero: string;
}

interface PersonaRow {
  IdI: number;
  NIFCifrado: string | null;
  NombreCifrado: string;
  Apellido1Cifrado: string | null;
  Apellido2Cifrado: string | null;
  FechaNacCifrada: string;
  Sexo: string;
  Genero: string;
}

/** Único servicio que accede al esquema `identidad` (ServicioIdentidad del diagrama de clases). */
@Injectable()
export class IdentityService {
  // Claves de desarrollo; en producción vendrán de un gestor de secretos.
  private readonly key: Buffer;
  private readonly hmacKey: Buffer;

  constructor(private readonly db: DatabaseService) {
    const base = secret('ARAFIT_ID_KEY', 'arafit-dev-key');
    this.key = crypto.createHash('sha256').update(base).digest();
    this.hmacKey = crypto.createHash('sha256').update(`hmac:${base}`).digest();
  }

  encrypt(text?: string | null): string | null {
    if (text == null || text === '') return null;
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', this.key, iv);
    const enc = Buffer.concat([cipher.update(String(text), 'utf8'), cipher.final()]);
    return Buffer.concat([iv, cipher.getAuthTag(), enc]).toString('base64');
  }

  decrypt(b64?: string | null): string | null {
    if (!b64) return null;
    const buf = Buffer.from(b64, 'base64');
    const decipher = crypto.createDecipheriv('aes-256-gcm', this.key, buf.subarray(0, 12));
    decipher.setAuthTag(buf.subarray(12, 28));
    return Buffer.concat([decipher.update(buf.subarray(28)), decipher.final()]).toString('utf8');
  }

  hash(text: string): string {
    return crypto.createHmac('sha256', this.hmacKey).update(String(text).trim().toUpperCase()).digest('hex');
  }

  private dataKey({ nombre, apellido1, apellido2, fechaNac }: PersonaInput): string {
    return this.hash([nombre, apellido1, apellido2, fechaNac].map((x) => (x || '').trim().toLowerCase()).join('|'));
  }

  findDuplicate(input: PersonaInput): number | null {
    const { identidad } = this.db;
    if (input.nif) {
      const byNif = identidad.prepare('SELECT IdI FROM Persona WHERE NIFHash = ?').get(this.hash(input.nif)) as { IdI: number } | undefined;
      if (byNif) return byNif.IdI;
    }
    const byData = identidad.prepare('SELECT IdI FROM Persona WHERE DatosHash = ?').get(this.dataKey(input)) as { IdI: number } | undefined;
    return byData?.IdI ?? null;
  }

  register(idI: number | bigint, input: PersonaInput & { idG: number }) {
    this.db.identidad
      .prepare(
        `INSERT INTO Persona (IdI, NIFCifrado, NIFHash, NombreCifrado, Apellido1Cifrado, Apellido2Cifrado, FechaNacCifrada, DatosHash, IdG)
         VALUES (?,?,?,?,?,?,?,?,?)`,
      )
      .run(
        idI,
        this.encrypt(input.nif),
        input.nif ? this.hash(input.nif) : null,
        this.encrypt(input.nombre),
        this.encrypt(input.apellido1),
        this.encrypt(input.apellido2),
        this.encrypt(input.fechaNac),
        this.dataKey(input),
        input.idG,
      );
  }

  personData(idI: number | bigint): PersonaDatos | null {
    const row = this.db.identidad.prepare('SELECT p.*, g.Sexo, g.Genero FROM Persona p JOIN Genero g USING (IdG) WHERE IdI = ?').get(idI) as
      | PersonaRow
      | undefined;
    if (!row) return null;
    return {
      idI: Number(idI),
      nif: this.decrypt(row.NIFCifrado),
      nombre: this.decrypt(row.NombreCifrado),
      apellido1: this.decrypt(row.Apellido1Cifrado),
      apellido2: this.decrypt(row.Apellido2Cifrado),
      fechaNac: this.decrypt(row.FechaNacCifrada),
      sexo: row.Sexo,
      genero: row.Genero,
    };
  }

  fullName(idI: number | bigint): string {
    const d = this.personData(idI);
    return d ? [d.nombre, d.apellido1, d.apellido2].filter(Boolean).join(' ') : `Escolar ${idI}`;
  }

  /** Edad exacta y sexo al medir: el motor de cálculo nunca descifra nada. */
  ageAndSex(idI: number | bigint, fechaLectura: string): { edad: number; sexo: string } | null {
    const d = this.personData(idI);
    return d?.fechaNac ? { edad: edadExacta(d.fechaNac, fechaLectura), sexo: d.sexo } : null;
  }

  genderId = (sexo: string): number => (sexo === 'M' ? 1 : 2);

  clearAll() {
    this.db.identidad.exec('DELETE FROM Persona;');
  }
}
