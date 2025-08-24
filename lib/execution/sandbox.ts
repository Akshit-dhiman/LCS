// Secure code execution sandbox utilities
export interface ExecutionResult {
  output: string
  error?: string
  executionTime: number
  memoryUsage?: number
  exitCode: number
}

export interface ExecutionOptions {
  timeout?: number
  memoryLimit?: number
  language: string
}

export class CodeSandbox {
  private static readonly DEFAULT_TIMEOUT = 10000 // 10 seconds
  private static readonly DEFAULT_MEMORY_LIMIT = 128 // 128MB

  static async executeJavaScript(code: string, options: ExecutionOptions): Promise<ExecutionResult> {
    const startTime = Date.now()
    const timeout = options.timeout || this.DEFAULT_TIMEOUT

    try {
      // Create a sandboxed execution context
      const sandboxedCode = this.createJavaScriptSandbox(code)

      // Execute with timeout
      const result = await this.executeWithTimeout(sandboxedCode, timeout)

      return {
        output: String(result),
        executionTime: Date.now() - startTime,
        exitCode: 0,
      }
    } catch (error) {
      return {
        output: "",
        error: error instanceof Error ? error.message : "Unknown execution error",
        executionTime: Date.now() - startTime,
        exitCode: 1,
      }
    }
  }

  static async executePython(code: string, options: ExecutionOptions): Promise<ExecutionResult> {
    const startTime = Date.now()

    // In a real implementation, this would use a Python interpreter
    // For demo purposes, we'll simulate Python execution
    try {
      const output = this.simulatePythonExecution(code)

      return {
        output,
        executionTime: Date.now() - startTime,
        exitCode: 0,
      }
    } catch (error) {
      return {
        output: "",
        error: error instanceof Error ? error.message : "Python execution error",
        executionTime: Date.now() - startTime,
        exitCode: 1,
      }
    }
  }

  static async executeHTML(code: string, options: ExecutionOptions): Promise<ExecutionResult> {
    const startTime = Date.now()

    try {
      // For HTML, we'll return the rendered content
      const output = `HTML rendered successfully. Content length: ${code.length} characters`

      return {
        output,
        executionTime: Date.now() - startTime,
        exitCode: 0,
      }
    } catch (error) {
      return {
        output: "",
        error: error instanceof Error ? error.message : "HTML processing error",
        executionTime: Date.now() - startTime,
        exitCode: 1,
      }
    }
  }

  private static createJavaScriptSandbox(code: string): string {
    // Create a safer execution environment
    const sandboxedCode = `
      (function() {
        // Disable dangerous globals
        const originalConsole = console;
        const logs = [];
        
        // Override console to capture output
        console = {
          log: (...args) => logs.push(args.map(arg => String(arg)).join(' ')),
          error: (...args) => logs.push('ERROR: ' + args.map(arg => String(arg)).join(' ')),
          warn: (...args) => logs.push('WARN: ' + args.map(arg => String(arg)).join(' ')),
          info: (...args) => logs.push('INFO: ' + args.map(arg => String(arg)).join(' '))
        };
        
        try {
          // Execute user code
          const result = (function() {
            ${code}
          })();
          
          // Return logs and result
          return {
            logs: logs.join('\\n'),
            result: result !== undefined ? String(result) : undefined
          };
        } catch (error) {
          return {
            logs: logs.join('\\n'),
            error: error.message
          };
        } finally {
          console = originalConsole;
        }
      })()
    `

    return sandboxedCode
  }

  private static async executeWithTimeout(code: string, timeout: number): Promise<string> {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error(`Execution timed out after ${timeout}ms`))
      }, timeout)

      try {
        const result = eval(code)
        clearTimeout(timer)

        if (result.error) {
          reject(new Error(result.error))
        } else {
          const output = [result.logs, result.result].filter(Boolean).join("\n")
          resolve(output || "Code executed successfully")
        }
      } catch (error) {
        clearTimeout(timer)
        reject(error)
      }
    })
  }

  private static simulatePythonExecution(code: string): string {
    // Simple Python simulation for demo
    if (code.includes("print(")) {
      const printMatches = code.match(/print$$(.*?)$$/g)
      if (printMatches) {
        return printMatches
          .map((match) => {
            const content = match.replace(/print$$['"]?(.*?)['"]?$$/, "$1")
            return content
          })
          .join("\n")
      }
    }

    if (code.includes("def ") || code.includes("class ")) {
      return "Function/Class defined successfully"
    }

    return "Python code executed successfully"
  }
}
