import { spawn } from 'node:child_process'

export default function globalSetup(): Promise<void> {
  return new Promise((resolve, reject) => {
    const proceso = spawn('node', ['scripts/preparar.mjs'], { stdio: 'inherit', shell: true })
    proceso.on('exit', (codigo) => {
      if (codigo === 0) resolve()
      else reject(new Error(`preparar terminó con código ${codigo}`))
    })
  })
}
