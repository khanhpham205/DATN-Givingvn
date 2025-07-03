import { FileSystem } from './types';

// Import fs statically; in environments where 'fs' is unavailable, this will fail at build time.
import * as fsModule from 'fs';

export function createFileSystem(fs?: typeof fsModule): FileSystem {

  const requireFsError = ''

  if (!fs) {
    fs = fsModule;
  }

  const readFile = fs
    ? function(filePath: string) {
      return new Promise<Buffer>((res, rej) => {
        fs.readFile(filePath, function(err: NodeJS.ErrnoException | null, buffer: Buffer) {
          return err ? rej(err) : res(buffer)
        })
      })
    }
    : function() {
      throw new Error(`readFile - failed to require fs in nodejs environment with error: ${requireFsError}`)
    }

  return {
    readFile
  }
}