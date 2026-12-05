import * as argon2 from 'argon2';
import { Callback } from '../types/types.dto';

export class Password {
  static hash(plainText: string, callback: Callback<string | null>) {
    argon2
      .hash(plainText, { memoryCost: 19456, timeCost: 2, parallelism: 1 })
      .then((r) => {
        return callback(null, r);
      });
  }

  static verify(hash: string, plainText: string, callback: Callback<boolean>) {
    argon2.verify(hash, plainText).then((r) => {
      return callback(null, r);
    });
  }
}
