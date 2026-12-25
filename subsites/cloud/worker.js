// 整站登录闸门的入口，逻辑都在 ../_gate/gate.js。
import { createGate } from '../_gate/gate.js'

export default { fetch: createGate() }
