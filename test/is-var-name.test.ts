import { test } from 'node:test'
import assert from 'node:assert/strict'
import isVarName from '../src/utils/isVarName.ts'

// parse() prints `nodes.<name>` for these and `nodes['<name>']` for the rest.
test('isVarName accepts identifiers and refuses a backslash, which would start an escape', () => {
  for (const name of ['Steel', '$x', 'a$b', '_1', 'Stahl_Ü', 'ab1']) assert.equal(isVarName(name), true, name)
  for (const name of ['Bolt\\M8', 'a\\u0041', 'ab\\', '1a', 'class', '', 'a b'])
    assert.equal(isVarName(name), false, name)
})
