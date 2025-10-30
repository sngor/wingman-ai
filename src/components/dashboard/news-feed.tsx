
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Newspaper, Loader2, AlertTriangle, ArrowRight } from 'lucide-react';
import { useNewsApiKey } from '@/hooks/use-news-api-key';
import { getAviationNews, type NewsArticle } from '@/lib/services/news-service';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { Skeleton } from '../ui/skeleton';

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
                    <p className="text-sm font-semibold line-clamp-3">{article.title}</p>
                </div>
                <p className="text-xs text-muted-foreground mt-2">{article.source.name} &bull; {formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })}</p>
            </div>
        </a>
    );
}


export function NewsFeed() {
    const { apiKey, isApiKeySet } = useNewsApiKey();
    const [articles, setArticles] = useState<NewsArticle[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!isApiKeySet) {
            setIsLoading(false);
            return;
        }

        async function fetchNews() {
            setIsLoading(true);
            setError(null);
            try {
                // Fetch only 3 articles for the dashboard view
                const news = await getAviationNews(apiKey!, 3);
                setArticles(news.articles);
            } catch (err: any) {
                setError(err.message || 'Failed to load news.');
            } finally {
                setIsLoading(false);
            }
        }

        fetchNews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isApiKeySet]);

    return (
        <Card className="flex flex-col">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Newspaper className="text-accent" />
                    Aviation News
                </CardTitle>
                <CardDescription>Latest headlines from around the industry.</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
                {!isApiKeySet ? (
                    <div className="flex flex-col h-full items-center justify-center gap-4 rounded-lg border border-dashed border-destructive/50 bg-destructive/10 p-8 text-center">
                        <AlertTriangle className="h-10 w-10 text-destructive" />
                        <p className="font-semibold text-destructive">News API Key Required</p>
                        <p className="max-w-md text-sm text-destructive/80">
                            Set your NewsAPI.org key in Settings to see the news feed.
                        </p>
                        <Button asChild>
                            <Link href="/settings">Go to Settings</Link>
                        </Button>
                    </div>
                ) : isLoading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <Skeleton className="h-48 w-full" />
                        <Skeleton className="h-48 w-full" />
                        <Skeleton className="h-48 w-full" />
                    </div>
                ) : error ? (
                    <div className="text-destructive text-sm text-center h-full flex items-center justify-center">{error}</div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {articles.map((article, index) => (
                           <ArticleCard key={article.url || index} article={article} />
                        ))}
                    </div>
                )}
            </CardContent>
             {isApiKeySet && !isLoading && !error && (
                <CardFooter>
                    <Button asChild variant="outline" className="w-full">
                        <Link href="/news">
                            View All News <ArrowRight className="ml-2" />
                        </Link>
                    </Button>
                </CardFooter>
            )}
        </Card>
    );
}
