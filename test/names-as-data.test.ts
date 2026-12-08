import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import ts from '@typescript/typescript6'
import parse, { type ParseOptions } from '../src/utils/parser.ts'
import { evaluate } from './module-sandbox.ts'

const NAMES: Record<string, string> = {
  'single quote': "Steel 'A'",
  'double quote': 'Steel "A"',
  backtick: 'Steel `A`',
  backslash: 'C:\\parts\\bolt',
  'backslash before a quote': "a\\'b",
  'backslash in an identifier': 'Bolt\\M8',
  'unicode escape in an identifier': 'a\\u0041',
  newline: 'line\nbreak',
  'newline and indent': 'line\n    break',
  'carriage return': 'line\r\nbreak',
  tab: 'a\tb',
  'line separator': 'a\u2028b',
  'paragraph separator': 'a\u2029b',
  'script end tag': '</script><script>pwn()</script>',
  'template substitution': '${pwn()}',
  'comment end': '*/ pwn() /*',
  braces: '{pwn()}',
  'angle brackets': '<group />',
  ampersand: 'Nut & Bolt',
  'ampersand before a semicolon': 'R&D; A&B',
  'numeric entity text': 'a&#65;b&#x42;',
  'entity text': 'a&amp;b&quot;c',
  nul: 'a\u0000b',
  empty: '',
  digits: '4711',
  ['__proto__']: '__proto__',
  constructor: 'constructor',
  'reserved word': 'class',
  identifier: 'Steel',
  'non-ASCII': 'Stahl Ü – 鋼',
  'astral characters': '🔩 Bolt 𝒳',
  'lone surrogate': 'a\uD800b',
  'very long': 'x'.repeat(20_000) + "'",
  'bracket breakout': "x']+pwn()+['",
  'double quote breakout': 'x"]+pwn()+["',
  'JSX attribute breakout': 'a" x={pwn()} y="',
  'template breakout': '`+pwn()+`',
  'escaped quote breakout': "\\'+pwn()+'",
}

function scene(name: string, { meshesOnly = false } = {}) {
  const material = new THREE.MeshStandardMaterial({ name })
  const geometry = new THREE.BoxGeometry(1, 1, 1)
  const named = <T extends THREE.Object3D>(object: T) => Object.assign(object, { name })
  const root = named(new THREE.Group())
  const mesh = named(new THREE.Mesh(geometry, material))
  mesh.userData = { name, id: name, [name]: name, nested: { [name]: name } }
  const twin = named(new THREE.Mesh(geometry, material))
  const morph = named(new THREE.Mesh(new THREE.BoxGeometry(), material))
  morph.morphTargetDictionary = { [name]: 0 }
  morph.morphTargetInfluences = [0]
  const light = named(new THREE.SpotLight())
  light.add(light.target)
  root.add(mesh, twin, morph)
  if (!meshesOnly)
    root.add(
      named(new THREE.InstancedMesh(new THREE.BoxGeometry(), material, 2)),
      named(new THREE.Bone()),
      light,
      named(new THREE.PerspectiveCamera())
    )
  const asset = { extras: { [name || 'empty']: name } }
  return {
    scene: root,
    animations: !meshesOnly ? [new THREE.AnimationClip(name, 1, [])] : [],
    parser: { json: { asset } },
  }
}

const OPTION_SETS: Record<string, (name: string) => ParseOptions> = {
  converter: (name) => ({
    keepnames: true,
    keepgroups: true,
    meta: true,
    shadows: true,
    precision: 3,
    url: name,
    header: name,
  }),
  'converter, unformatted': (name) => ({ ...OPTION_SETS.converter!(name), formatlimit: 0 }),
  types: (name) => ({ types: true, instance: true, keepnames: true, keepgroups: true, url: name }),
  'types, unformatted': (name) => ({ ...OPTION_SETS.types!(name), formatlimit: 0 }),
  'pruned, from fileName': (name) => ({ fileName: name, meta: true }),
  instanceall: (name) => ({ instanceall: true, keepnames: true, url: name, formatlimit: 0 }),
}

function typeNames(source: string) {
  const file = ts.createSourceFile('model.tsx', source, ts.ScriptTarget.Latest, false, ts.ScriptKind.TSX)
  const keys: string[] = []
  const actions: string[] = []
  const visit = (node: ts.Node) => {
    if (ts.isTypeAliasDeclaration(node) && node.name.text === 'ActionName')
      for (const member of ts.isUnionTypeNode(node.type) ? node.type.types : [node.type])
        if (ts.isLiteralTypeNode(member) && ts.isStringLiteral(member.literal)) actions.push(member.literal.text)
    const type = ts.isPropertySignature(node) && node.type && ts.isTypeReferenceNode(node.type) && node.type.typeName
    if (type && ts.isQualifiedName(type) && ts.isIdentifier(type.left) && type.left.text === 'THREE') {
      const key = (node as ts.PropertySignature).name
      keys.push(
        ts.isComputedPropertyName(key) ? (key.expression as ts.StringLiteral).text : (key as ts.Identifier).text
      )
    }
    ts.forEachChild(node, visit)
  }
  visit(file)
  return { keys, actions }
}

const quiet = async <T>(fn: () => Promise<T>) => {
  const error = console.error
  console.error = () => {}
  try {
    return await fn()
  } finally {
    console.error = error
  }
}

for (const [setName, optionsFor] of Object.entries(OPTION_SETS))
  for (const [label, name] of Object.entries(NAMES))
    test(`${setName}: a name with ${label} stays data`, async () => {
      const options = optionsFor(name)
      // As the CLI writes it: a lone surrogate does not survive UTF-8.
      const source = Buffer.from(
        await quiet(() => parse(scene(name, { meshesOnly: !!options.instanceall }), options)),
        'utf8'
      ).toString('utf8')
      const run = evaluate(source, { tsx: !!options.types })
      assert.equal(run.payloadRan, false)
      for (const read of [...run.materials, ...run.nodes]) assert.equal(read, name)
      if (name) assert.ok(run.materials.includes(name) || options.instanceall)
      for (const read of run.names) assert.equal(read, name)
      if (name && options.keepnames) assert.ok(run.names.length > 0)
      const url = options.url ?? '/' + name
      for (const read of run.urls) assert.equal(read, url)
      // As JSON: the module's objects come from the sandbox's realm. A key the module set as a
      // prototype instead of an own property is missing from it.
      if (options.meta)
        for (const userData of run.userData)
          assert.equal(
            JSON.stringify(userData),
            JSON.stringify({ name, id: name, [name]: name, nested: { [name]: name } })
          )
      if (options.types) {
        const { keys, actions } = typeNames(source)
        assert.deepEqual(actions, [name])
        for (const key of keys) assert.equal(key, name)
        if (name) assert.ok(keys.length > 0)
      }
    })
