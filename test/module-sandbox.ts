import vm from 'node:vm'
import ts from '@typescript/typescript6'

export interface Evaluation {
  payloadRan: boolean
  names: string[]
  userData: unknown[]
  materials: string[]
  nodes: string[]
  urls: string[]
}

export function compile(source: string, { tsx = false } = {}): string {
  const { outputText, diagnostics = [] } = ts.transpileModule(source, {
    fileName: tsx ? 'model.tsx' : 'model.jsx',
    reportDiagnostics: true,
    compilerOptions: { jsx: ts.JsxEmit.React, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  })
  if (diagnostics.length) {
    const messages = diagnostics.map((d) => ts.flattenDiagnosticMessageText(d.messageText, '\n'))
    throw new SyntaxError(messages.join('\n'))
  }
  return outputText
}

export function evaluate(source: string, { tsx = false } = {}): Evaluation {
  const js = compile(source, { tsx })
  const result: Evaluation = { payloadRan: false, names: [], userData: [], materials: [], nodes: [], urls: [] }
  const recorder = (keys: string[]) =>
    new Proxy({}, { get: (_, key) => (typeof key === 'string' && keys.push(key), {}) })
  const nodes = recorder(result.nodes)
  const materials = recorder(result.materials)
  const React = {
    createElement(type: unknown, props: Record<string, unknown> | null, ...children: unknown[]) {
      if (props && 'name' in props) result.names.push(props.name as string)
      if (props && 'userData' in props) result.userData.push(props.userData)
      return { type, props, children }
    },
    createContext: () => ({ Provider: 'Provider' }),
    useContext: () => new Proxy({}, { get: (_, key) => String(key) }),
    useMemo: (fn: () => unknown) => fn(),
    useRef: () => ({}),
  }
  const useGLTF = Object.assign(
    (url: string) => (result.urls.push(url), { nodes, materials, animations: [], scene: {} }),
    { preload: (url: string) => void result.urls.push(url) }
  )
  const modules: Record<string, unknown> = {
    react: { __esModule: true, default: React },
    '@react-three/drei': {
      useGLTF,
      useAnimations: () => ({ actions: {} }),
      Merged: 'Merged',
      PerspectiveCamera: 'PerspectiveCamera',
      OrthographicCamera: 'OrthographicCamera',
    },
    '@react-three/fiber': { useGraph: () => ({ nodes, materials }) },
    'three-stdlib': { SkeletonUtils: { clone: (scene: unknown) => scene } },
    three: {},
  }
  const module = { exports: {} as Record<string, (props: object) => unknown> }
  const context = {
    module,
    exports: module.exports,
    require: (id: string) => modules[id],
    pwn: () => void (result.payloadRan = true),
  }
  vm.runInNewContext(js, context, { timeout: 5_000 })
  const { Model = module.exports.default, Instances } = module.exports
  Instances?.({ children: null })
  Model!({})
  return result
}
