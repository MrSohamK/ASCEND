import {writeFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
writeFileSync('.preview-key',randomBytes(32),{mode:0o600})
