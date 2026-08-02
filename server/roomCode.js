import { customAlphabet } from 'nanoid'

// No ambiguous chars (0/O, 1/I) so codes are easy to read aloud and type on an iPad.
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const generate = customAlphabet(alphabet, 4)

export function generateRoomCode(isTaken) {
  let code = generate()
  while (isTaken(code)) {
    code = generate()
  }
  return code
}

export function generateToken() {
  return customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789', 24)()
}
