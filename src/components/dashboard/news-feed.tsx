
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Newspaper, Loader2, AlertTriangle } from 'lucide-react';
import { useNewsApiKey } from '@/hooks/use-news-api-key';
import { getAviationNews, type NewsArticle } from '@/lib/services/news-service';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';

function ArticleCard({ article }: { article: NewsArticle }) {
    return (
        <a href={article.url} target="_blank" rel="noopener noreferrer" className="block rounded-lg border bg-card text-card-foreground shadow-sm transition-colors hover:bg-muted/50">
            <div className="p-4">
                {article.urlToImage && (
                    <div className="aspect-video w-full relative overflow-hidden rounded-md mb-4">
                        {/* We use an img tag here because the domains are dynamic */}
                        <img src={article.urlToImage} alt={article.title} className="w-full h-full object-cover" />
                    </div>
                )}
                <div className="space-y-1.5">
                    <p className="text-sm font-semibold">{article.title}</p>
                    <p className="text-xs text-muted-foreground">{article.source.name} &bull; {formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })}</p>
                </div>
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
                const news = await getAviationNews(apiKey!);
                setArticles(news.articles);
            } catch (err: any) {
                setError(err.message || 'Failed to load news.');
            } finally {
                setIsLoading(false);
            }
        }

        fetchNews();
    }, [isApiKeySet, apiKey]);

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Newspaper className="text-accent" />
                    Aviation News
                </CardTitle>
                <CardDescription>Latest headlines from around the industry.</CardDescription>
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
                ) : isLoading ? (
                    <div className="flex h-48 items-center justify-center">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                ) : error ? (
                    <div className="text-destructive text-sm text-center">{error}</div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {articles.slice(0, 3).map((article, index) => (
                           <ArticleCard key={article.url || index} article={article} />
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
