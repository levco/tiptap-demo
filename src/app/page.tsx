'use client'

import { useState, useEffect, useCallback } from 'react'
import Editor from '@/components/Editor'
import { Button } from '@/components/ui/button'
import { Plus, X, Moon, Sun } from 'lucide-react'
import { JSONContent } from '@tiptap/react'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { useTheme } from '@/contexts/ThemeContext'

interface Page {
  id: string
  content: JSONContent // JSON content from TipTap editor 
}

const STORAGE_KEY = 'notebook-pages'

export default function Home() {
  const [pages, setPages] = useState<Page[]>([])
  const [isLoaded, setIsLoaded] = useState(false)
  const [isMounted, setIsMounted] = useState(false)
  const { theme, toggleTheme } = useTheme()

  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Load data from localStorage on mount
  useEffect(() => {
    try {
      const savedPages = localStorage.getItem(STORAGE_KEY)
      if (savedPages) {
        const parsedPages = JSON.parse(savedPages)
        setPages(parsedPages)
      } else {
        // Initialize with default page if no saved data
        setPages([{ id: '1', content: {}}])
      }
    } catch (error) {
      console.error('Failed to load pages from localStorage:', error)
      // Fallback to default page
      setPages([{ id: '1', content: {}}])
    }
    setIsLoaded(true)
  }, [])

  // Save to localStorage whenever pages change
  const saveToStorage = useCallback((updatedPages: Page[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedPages))
    } catch (error) {
      console.error('Failed to save pages to localStorage:', error)
    }
  }, [])

  // Debounced save function
  const debouncedSave = useCallback(
    (() => {
      let timeoutId: NodeJS.Timeout
      return (updatedPages: Page[]) => {
        clearTimeout(timeoutId)
        timeoutId = setTimeout(() => {
          saveToStorage(updatedPages)
        }, 500) // Save after 500ms of no changes
      }
    })(),
    [saveToStorage]
  )

  const addNewPage = () => {
    const newId = (pages.length + 1).toString()
    const newPage: Page = {
      id: newId,
      content: {},
    }
    const updatedPages = [...pages, newPage]
    setPages(updatedPages)
    saveToStorage(updatedPages) // Save immediately when adding pages
  }

  const updatePageContent = (pageId: string, content: JSONContent) => {
    const updatedPages = pages.map(page => 
      page.id === pageId ? { ...page, content } : page
    )
    setPages(updatedPages)
    debouncedSave(updatedPages) // Use debounced save for content updates
  }

  const deletePage = (pageId: string) => {
    // Prevent deleting the last remaining page
    if (pages.length <= 1) {
      return
    }
    
    const updatedPages = pages.filter(page => page.id !== pageId)
    setPages(updatedPages)
    saveToStorage(updatedPages) // Save immediately when deleting pages
  }

  // Don't render until data is loaded to prevent flash
  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-background py-8 flex items-center justify-center">
        <div className="text-muted-foreground">Loading notebook...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">My Notebook</h1>
            <p className="text-muted-foreground">A very cool notebook. Built with shadcn/ui and tiptap.</p>
          </div>
          {isMounted && (
            <Button
              variant="outline"
              size="icon"
              onClick={toggleTheme}
              className="ml-4"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>
          )}
        </div>
        
        {/* All Pages Rendered Vertically */}
        <div className="space-y-6">
          {pages.map((page, index) => (
            <div key={page.id} className="relative">
              <Card className="w-full max-w-4xl mx-auto gap-0">
                <CardHeader className="py-0">
                  <div className="flex items-center justify-end">
                    {pages.length > 1 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deletePage(page.id)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <Editor 
                    content={page.content} 
                    onChange={(content) => updatePageContent(page.id, content)}
                  />
                </CardContent>
                <CardFooter className="py-0 flex items-center justify-end text-muted-foreground">
                  {index + 1}
                </CardFooter>
              </Card>
            </div>
          ))}
          
          {/* Add New Page Button */}
          <div className="flex justify-center pt-4">
            <Button
              variant="outline"
              size="lg"
              onClick={addNewPage}
              className="w-full max-w-sm text-muted-foreground"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add New Page
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
