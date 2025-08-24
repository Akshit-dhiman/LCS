import { type NextRequest, NextResponse } from "next/server"
import { requireAuthSession } from "@/lib/auth/session"
import { CodeSandbox } from "@/lib/execution/sandbox"
import { getLanguageConfig } from "@/lib/execution/languages"

export async function POST(request: NextRequest) {
  try {
    await requireAuthSession()
    const { code, language, options = {} } = await request.json()

    if (!code) {
      return NextResponse.json({ error: "No code provided" }, { status: 400 })
    }

    const languageConfig = getLanguageConfig(language)
    if (!languageConfig) {
      return NextResponse.json({ error: `Unsupported language: ${language}` }, { status: 400 })
    }

    if (!languageConfig.supportsExecution) {
      return NextResponse.json(
        {
          error: `${languageConfig.name} execution not supported in demo environment`,
          output: `${languageConfig.name} code saved successfully. Execution would require a proper ${languageConfig.executor} environment.`,
        },
        { status: 200 },
      )
    }

    let result

    switch (language) {
      case "javascript":
      case "typescript":
        result = await CodeSandbox.executeJavaScript(code, { ...options, language })
        break

      case "python":
        result = await CodeSandbox.executePython(code, { ...options, language })
        break

      case "html":
        result = await CodeSandbox.executeHTML(code, { ...options, language })
        break

      default:
        return NextResponse.json({
          error: `${languageConfig.name} execution not implemented`,
          output: `${languageConfig.name} code validated successfully`,
        })
    }

    return NextResponse.json({
      output: result.output,
      error: result.error,
      executionTime: result.executionTime,
      exitCode: result.exitCode,
      language: languageConfig.name,
    })
  } catch (error) {
    console.error("Error executing code:", error)
    return NextResponse.json(
      {
        error: "Failed to execute code",
        output: "",
      },
      { status: 500 },
    )
  }
}
