export interface LanguageConfig {
  name: string
  extension: string
  executor: string
  template: string
  supportsExecution: boolean
}

export const SUPPORTED_LANGUAGES: Record<string, LanguageConfig> = {
  javascript: {
    name: "JavaScript",
    extension: "js",
    executor: "node",
    template: `// Welcome to JavaScript!
console.log('Hello, World!');

// Try some basic operations
const numbers = [1, 2, 3, 4, 5];
const doubled = numbers.map(n => n * 2);
console.log('Doubled numbers:', doubled);`,
    supportsExecution: true,
  },
  typescript: {
    name: "TypeScript",
    extension: "ts",
    executor: "ts-node",
    template: `// Welcome to TypeScript!
interface User {
  name: string;
  age: number;
}

const user: User = {
  name: 'Alice',
  age: 30
};

console.log(\`Hello, \${user.name}! You are \${user.age} years old.\`);`,
    supportsExecution: true,
  },
  python: {
    name: "Python",
    extension: "py",
    executor: "python3",
    template: `# Welcome to Python!
print("Hello, World!")

# Try some basic operations
numbers = [1, 2, 3, 4, 5]
doubled = [n * 2 for n in numbers]
print(f"Doubled numbers: {doubled}")

# Define a simple function
def greet(name):
    return f"Hello, {name}!"

print(greet("Python"))`,
    supportsExecution: true,
  },
  html: {
    name: "HTML",
    extension: "html",
    executor: "browser",
    template: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Web Page</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        .highlight { background-color: yellow; }
    </style>
</head>
<body>
    <h1>Welcome to HTML!</h1>
    <p>This is a <span class="highlight">highlighted</span> paragraph.</p>
    <ul>
        <li>Item 1</li>
        <li>Item 2</li>
        <li>Item 3</li>
    </ul>
</body>
</html>`,
    supportsExecution: true,
  },
  css: {
    name: "CSS",
    extension: "css",
    executor: "browser",
    template: `/* Welcome to CSS! */
body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    line-height: 1.6;
    margin: 0;
    padding: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
}

.container {
    max-width: 800px;
    margin: 0 auto;
    background: rgba(255, 255, 255, 0.1);
    padding: 30px;
    border-radius: 10px;
    backdrop-filter: blur(10px);
}

h1 {
    text-align: center;
    margin-bottom: 30px;
    text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
}`,
    supportsExecution: false,
  },
  java: {
    name: "Java",
    extension: "java",
    executor: "javac",
    template: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
        
        // Try some basic operations
        int[] numbers = {1, 2, 3, 4, 5};
        System.out.print("Doubled numbers: ");
        for (int number : numbers) {
            System.out.print((number * 2) + " ");
        }
        System.out.println();
    }
}`,
    supportsExecution: false,
  },
  cpp: {
    name: "C++",
    extension: "cpp",
    executor: "g++",
    template: `#include <iostream>
#include <vector>

int main() {
    std::cout << "Hello, World!" << std::endl;
    
    // Try some basic operations
    std::vector<int> numbers = {1, 2, 3, 4, 5};
    std::cout << "Doubled numbers: ";
    for (int number : numbers) {
        std::cout << (number * 2) << " ";
    }
    std::cout << std::endl;
    
    return 0;
}`,
    supportsExecution: false,
  },
  go: {
    name: "Go",
    extension: "go",
    executor: "go",
    template: `package main

import "fmt"

func main() {
    fmt.Println("Hello, World!")
    
    // Try some basic operations
    numbers := []int{1, 2, 3, 4, 5}
    fmt.Print("Doubled numbers: ")
    for _, number := range numbers {
        fmt.Printf("%d ", number*2)
    }
    fmt.Println()
}`,
    supportsExecution: false,
  },
  rust: {
    name: "Rust",
    extension: "rs",
    executor: "rustc",
    template: `fn main() {
    println!("Hello, World!");
    
    // Try some basic operations
    let numbers = vec![1, 2, 3, 4, 5];
    let doubled: Vec<i32> = numbers.iter().map(|x| x * 2).collect();
    println!("Doubled numbers: {:?}", doubled);
}`,
    supportsExecution: false,
  },
}

export function getLanguageConfig(language: string): LanguageConfig | null {
  return SUPPORTED_LANGUAGES[language] || null
}

export function getSupportedLanguages(): LanguageConfig[] {
  return Object.values(SUPPORTED_LANGUAGES)
}
