/** Bo‘ysunadigan joyi yo‘q, xodim ham bo‘lmagan rollar. */
export const OUTSIDE_TREE = ['STUDENT', 'PARENT']

/** `id` ga bevosita yoki bilvosita bo‘ysunadigan rollar. */
export function subordinatesOf(roles, id) {
  const found = new Set()
  let layer = [id]
  while (layer.length > 0) {
    const above = layer
    layer = roles
      .filter((role) => !found.has(role.id) && role.superiorIds.some((superior) => above.includes(superior)))
      .map((role) => role.id)
    for (const item of layer) found.add(item)
  }
  return found
}

/** Daraxt: har rol bir marta, eng yuqoridagi rahbarining ostida. `[{ role, children }]`. */
export function buildTree(roles) {
  const staff = roles.filter(({ code }) => !OUTSIDE_TREE.includes(code))
  const nodes = new Map()
  const add = (role) => {
    const node = { role, children: [] }
    nodes.set(role.id, node)
    return node
  }
  const roots = staff.filter(({ superiorIds }) => superiorIds.length === 0).map(add)
  let layer = roots
  while (layer.length > 0) {
    layer = layer.flatMap((parent) => {
      const next = staff
        .filter((role) => !nodes.has(role.id) && role.superiorIds.includes(parent.role.id))
        .map(add)
      parent.children.push(...next)
      return next
    })
  }
  return roots
}
