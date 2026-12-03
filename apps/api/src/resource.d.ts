// resource files are inlined as strings at build time (esbuild text loader)
declare module '*.lua' {
  const content: string
  export default content
}

declare module '*.html' {
  const content: string
  export default content
}

declare module '*.txt' {
  const content: string
  export default content
}
