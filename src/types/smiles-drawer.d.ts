/* eslint-disable @typescript-eslint/no-unused-vars */
declare module 'smiles-drawer' {
  class SmiDrawer {
    constructor(options?: Record<string, unknown>)
    draw(
      smiles: string,
      canvas: HTMLCanvasElement,
      theme?: string,
      successCallback?: () => void,
      errorCallback?: (err: unknown) => void
    ): void
  }

  interface SmilesDrawerNS {
    SmiDrawer: typeof SmiDrawer
    Version: string
  }

  const SmilesDrawer: SmilesDrawerNS
  export default SmilesDrawer
}
