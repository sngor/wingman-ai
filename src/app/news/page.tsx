
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Newspaper, Loader2, AlertTriangle, Search } from 'lucide-react';
import { useNewsApiKey } from '@/hooks/use-news-api-key';
import Link from 'next/link';
import { getAviationNews, type NewsArticle } from '@/lib/services/news-service';
import { formatDistanceToNow } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';
import { newsAnalyzer, type NewsAnalyzerOutput } from '@/ai/flows/news-analyzer-flow';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';


function ArticleCard({ article }: { article: NewsArticle }) {
    return (
        <a href={article.url} target="_blank" rel="noopener noreferrer" className="block rounded-lg border bg-card text-card-foreground shadow-sm transition-colors hover:bg-muted/50 h-full">
            <div className="p-4 flex flex-col h-full">
                {article.urlToImage && (
                    <div className="aspect-video w-full relative overflow-hidden rounded-md mb-4">
                        <img src={article.urlToImage} alt={article.title} className="w-full h-full object-cover" />
                    </div>
                )}
                <div className="space-y-1.5 flex-grow">
                    <p className="font-semibold">{article.title}</p>
                     <p className="text-sm text-muted-foreground line-clamp-3">{article.description}</p>
                </div>
                <p className="text-xs text-muted-foreground mt-4">{article.source.name} &bull; {formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })}</p>
            </div>
        </a>
    );
}

export default function NewsPage() {
    const { apiKey, isApiKeySet } = useNewsApiKey();
    const [articles, setArticles] = useState<NewsArticle[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [alert, setAlert] = useState<NewsAnalyzerOutput | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchNews = async (query?: string) => {
        if (!isApiKeySet) {
            setIsLoading(false);
            return;
        }
        setIsLoading(true);
        setError(null);
        if(!query) { // Only clear alert on a new general fetch, not a specific search
             setAlert(null);
        }

        try {
            const news = await getAviationNews(apiKey!, 20, query);
            setArticles(news.articles);

            // Only run the critical alert analysis on the default news feed
            if (!query && news.articles.length > 0) {
                const analysis = await newsAnalyzer({
                    articles: news.articles.map(a => ({ title: a.title, description: a.description || '' }))
                });
                if (analysis.isAlert) {
                    setAlert(analysis);
                }
            }
        } catch (err: any) {
            setError(err.message || 'Failed to load news.');
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        fetchNews();
    }, [isApiKeySet, apiKey]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        fetchNews(searchTerm);
    }


    return (
        <div className="space-y-6">
            {alert?.isAlert && (
                 <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>{alert.alertTitle}</AlertTitle>
                    <AlertDescription>
                        {alert.alertMessage}
                    </AlertDescription>
                </Alert>
            )}

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Newspaper className="text-accent" />
                        Aviation News
                    </CardTitle>
                    <CardDescription>Latest headlines from around the industry. Search by keyword to filter results.</CardDescription>
                </CardHeader>
                <CardContent>
                    {!isApiKeySet ? (
                        <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed border-destructive/50 bg-destructive/10 p-8 text-center">
                            <AlertTriangle className="h-10 w-10 text-destructive" />
                            <p className="font-semibold text-destructive">News API Key Required</p>
                            <p className="max-w-md text-sm text-destructive/80">
                                You need to set your NewsAPI.org API key to see the aviation news feed.
                            </p>
                            <Button asChild>
                                <Link href="/settings">Go to Settings</Link>
                            </Button>
                        </div>
                    ) : (
                        <form onSubmit={handleSearch} className="flex items-center gap-2">
                            <Input
                                icon={Search}
                                placeholder="Search for a topic..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            <Button type="submit" disabled={isLoading}>
                                {isLoading && searchTerm ? <Loader2 className="animate-spin" /> : <Search />}
                                Search
                            </Button>
                        </form>
                    )}
                </CardContent>
            </Card>

            {isApiKeySet && (
                <>
                    {isLoading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-80 w-full" />)}
                        </div>
                    ) : error ? (
                        <Card className="border-destructive bg-destructive/10">
                            <CardHeader className="flex-row gap-4 items-center">
                                <AlertTriangle className="h-8 w-8 text-destructive" />
                                <div>
                                    <CardTitle className="text-destructive">Error</CardTitle>
                                    <CardDescription className="text-destructive/80">{error}</CardDescription>
                                </div>
                            </CardHeader>
                        </Card>
                    ) : articles.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {articles.map((article, index) => (
                                <ArticleCard key={article.url || index} article={article} />
                            ))}
                        </div>
                    ) : (
                        <div className="flex h-40 flex-col items-center justify-center rounded-lg border-2 border-dashed bg-muted/50 text-center text-muted-foreground">
                            <Newspaper className="h-8 w-8" />
                            <p className="mt-2 font-semibold">No Articles Found</p>
                            <p className="mt-1 text-sm">Your search returned no results. Try another keyword.</p>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
