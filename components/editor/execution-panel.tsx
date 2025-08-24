"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Play, Square, Clock, Zap } from "lucide-react"

interface ExecutionResult {
  output: string
  error?: string
  executionTime: number
  exitCode: number
  language: string
  timestamp: Date
}

interface ExecutionPanelProps {
  onExecute: () => Promise<any>
  isExecuting: boolean
  language: string
}

export function ExecutionPanel({ onExecute, isExecuting, language }: ExecutionPanelProps) {
  const [results, setResults] = useState<ExecutionResult[]>([])
  const [currentResult, setCurrentResult] = useState<ExecutionResult | null>(null)

  const handleExecute = async () => {
    try {
      const result = await onExecute()
      const executionResult: ExecutionResult = {
        ...result,
        timestamp: new Date(),
      }

      setCurrentResult(executionResult)
      setResults((prev) => [executionResult, ...prev.slice(0, 9)]) // Keep last 10 results
    } catch (error) {
      const errorResult: ExecutionResult = {
        output: "",
        error: error instanceof Error ? error.message : "Unknown error",
        executionTime: 0,
        exitCode: 1,
        language,
        timestamp: new Date(),
      }

      setCurrentResult(errorResult)
      setResults((prev) => [errorResult, ...prev.slice(0, 9)])
    }
  }

  return (
    <div className="w-96 border-l bg-muted/5 flex flex-col">
      {/* Header */}
      <div className="border-b px-4 py-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">Execution</h3>
          <div className="flex items-center gap-2">
            <Button size="sm" onClick={handleExecute} disabled={isExecuting} className="h-8">
              {isExecuting ? (
                <>
                  <Square className="h-3 w-3 mr-1" />
                  Running...
                </>
              ) : (
                <>
                  <Play className="h-3 w-3 mr-1" />
                  Run
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col">
        <Tabs defaultValue="output" className="flex-1 flex flex-col">
          <TabsList className="grid w-full grid-cols-2 mx-4 mt-2">
            <TabsTrigger value="output">Output</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>

          <TabsContent value="output" className="flex-1 flex flex-col mt-2">
            <div className="px-4 pb-2">
              {currentResult && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                  <Badge variant={currentResult.exitCode === 0 ? "default" : "destructive"}>
                    {currentResult.exitCode === 0 ? "Success" : "Error"}
                  </Badge>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {currentResult.executionTime}ms
                  </div>
                  <div className="flex items-center gap-1">
                    <Zap className="h-3 w-3" />
                    {currentResult.language}
                  </div>
                </div>
              )}
            </div>

            <ScrollArea className="flex-1 px-4">
              <pre className="text-xs font-mono whitespace-pre-wrap break-words">
                {currentResult ? (
                  currentResult.error ? (
                    <span className="text-destructive">{currentResult.error}</span>
                  ) : (
                    currentResult.output || "No output"
                  )
                ) : (
                  <span className="text-muted-foreground">Run your code to see output here</span>
                )}
              </pre>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="history" className="flex-1 flex flex-col mt-2">
            <ScrollArea className="flex-1 px-4">
              <div className="space-y-2">
                {results.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No execution history yet</p>
                ) : (
                  results.map((result, index) => (
                    <Card
                      key={index}
                      className="cursor-pointer hover:bg-accent/50"
                      onClick={() => setCurrentResult(result)}
                    >
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <Badge variant={result.exitCode === 0 ? "default" : "destructive"} className="text-xs">
                            {result.exitCode === 0 ? "Success" : "Error"}
                          </Badge>
                          <span className="text-xs text-muted-foreground">{result.timestamp.toLocaleTimeString()}</span>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="text-xs text-muted-foreground mb-1">
                          {result.language} • {result.executionTime}ms
                        </div>
                        <pre className="text-xs font-mono truncate">{result.error || result.output || "No output"}</pre>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
