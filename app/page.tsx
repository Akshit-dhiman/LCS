import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center justify-between">
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold">LiveCodeShare</h1>
          </div>
          <div className="flex items-center space-x-2">
            <Button asChild variant="ghost">
              <Link href="/auth/login">Sign In</Link>
            </Button>
            <Button asChild>
              <Link href="/auth/signup">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="container py-24 md:py-32">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
              Code Together in <span className="text-primary">Real-Time</span>
            </h1>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              LiveCodeShare is a collaborative code editor that lets you write, share, and execute code together with
              your team in real-time. Perfect for pair programming, code reviews, and technical interviews.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Button asChild size="lg">
                <Link href="/auth/signup">Start Coding Together</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/auth/login">Sign In</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="container py-24">
          <div className="mx-auto max-w-4xl">
            <h2 className="text-3xl font-bold text-center mb-12">Everything you need for collaborative coding</h2>
            <div className="grid gap-8 md:grid-cols-3">
              <Card>
                <CardHeader>
                  <CardTitle>Real-time Collaboration</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    See changes instantly as your team codes together. Multiple cursors, live editing, and synchronized
                    views.
                  </CardDescription>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Role-based Permissions</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    Control who can edit, view, or manage your coding sessions with flexible permission system.
                  </CardDescription>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Code Execution</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    Run your code directly in the browser with our secure sandboxed execution environment.
                  </CardDescription>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-6">
        <div className="container text-center text-sm text-muted-foreground">
          © 2024 LiveCodeShare. Built for collaborative coding.
        </div>
      </footer>
    </div>
  )
}
