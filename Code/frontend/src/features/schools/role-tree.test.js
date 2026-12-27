import { expect, it } from 'vitest'
import { buildTree, subordinatesOf } from './role-tree.js'

const role = (id, ...superiorIds) => ({ id, code: id, superiorIds })
const ROLES = [
  role('ADMIN'),
  role('DIRECTOR', 'ADMIN'),
  role('PRIMARY', 'DIRECTOR'),
  role('SENIOR', 'DIRECTOR'),
  role('TEACHER', 'SENIOR', 'PRIMARY'),
  role('ASSISTANT', 'TEACHER', 'DIRECTOR'),
  role('STUDENT'),
]
const shape = (nodes) => Object.fromEntries(nodes.map(({ role: { id }, children }) => [id, shape(children)]))

it('har rol daraxtda bir marta, eng yuqori rahbari ostida turadi', () => {
  expect(shape(buildTree(ROLES))).toEqual({
    ADMIN: { DIRECTOR: { PRIMARY: { TEACHER: {} }, SENIOR: {}, ASSISTANT: {} } },
  })
})

it('bo‘ysunuvchilar bilvosita ham topiladi', () => {
  expect([...subordinatesOf(ROLES, 'PRIMARY')]).toEqual(['TEACHER', 'ASSISTANT'])
  expect(subordinatesOf(ROLES, 'ASSISTANT').size).toBe(0)
})
